"""Productos de las cadenas de comida rápida, leídos de la tabla nutricional que publica cada una para España.

Uso:  python herramientas/leer_cadenas.py CARPETA [ver]
  CARPETA tiene lo descargado de cada cadena (los PDF no se guardan en el repositorio: son suyos; aquí solo quedan las cifras):
    mcd/*.html  fichas de https://mcdonalds.es/productos/<sección>/<producto>
    bkes.pdf kfc.pdf subes.pdf tp.pdf tb2.pdf sbx.pdf fg.pdf tim.pdf plk.pdf  (enlace y fecha de cada uno en CADENAS)
Escribe datos/cadenas.json: {"cadenas": {id: {n, url, fecha}}, "al": [{c, n, k, p, h, g, ra, s, x}]}
  k p h g = por 100 g · ra = gramos de la unidad que se pide · x=1 si la cadena no publica el peso (entonces k p h g son de la
  unidad entera y ra vale 100: en la web se cuenta por unidades, sin gramos) · s = sección.
Cada cifra se lee por la posición de su columna en la página, nunca por orden de texto. Una fila cuyas calorías no cuadran con sus
macros (4·proteína + 4·hidratos + 9·grasa + 2·fibra) se descarta y se apunta en pantalla.
"""
import glob, json, os, re, sys, unicodedata
import fitz
aqui = os.path.dirname(os.path.abspath(__file__)); web = os.path.dirname(aqui)
D = sys.argv[1]; ver = 'ver' in sys.argv
NUM = re.compile(r'^[<≤]?-?\d[\d.,]*$')
CADENAS = {
    'mcd': ("McDonald's", 'https://mcdonalds.es/productos', '2026-12'),
    'bk': ('Burger King', 'https://www.burgerking.es', '2026-03'),
    'kfc': ('KFC', 'https://static.kfc.es/pdf/contenido-nutricional.pdf', '2026-08'),
    'sub': ('Subway', 'https://subwayspain.com/es/menu/informacion-sobre-alergenos-nutricional', '2025-09'),
    'tp': ('Telepizza', 'https://www.telepizza.es', '2026-11'),
    'tb': ('Taco Bell', 'https://tacobell.es/es/informacion-nutricional', '2025-04'),
    'sbx': ('Starbucks', 'https://www.starbucks.es/informacion-nutricional', '2026-12'),
    'fg': ('Five Guys', 'https://www.fiveguys.es/informacion-sobre-nutricion-y-alergias/', '2026-09'),
    'tim': ('Tim Hortons', 'https://tim-hortons.es', '2026-11'),
    'plk': ('Popeyes', 'https://www.popeyes.es', '2023-03'),
    # sin tabla pública en España: cifras del USDA (SR Legacy) para la carta de Estados Unidos
    'dom': ("Domino's", 'https://fdc.nal.usda.gov', '2018-04'),
    'ph': ('Pizza Hut', 'https://fdc.nal.usda.gov', '2018-04'),
    'pj': ("Papa John's", 'https://fdc.nal.usda.gov', '2018-04'),
    'lc': ('Little Caesars', 'https://fdc.nal.usda.gov', '2018-04'),
    'wen': ("Wendy's", 'https://fdc.nal.usda.gov', '2018-04'),
    'cfa': ('Chick-fil-A', 'https://fdc.nal.usda.gov', '2018-04'),
    'tgi': ("TGI Friday's", 'https://fdc.nal.usda.gov', '2018-04'),
}
EEUU = {'dom', 'ph', 'pj', 'lc', 'wen', 'cfa', 'tgi'}


def num(t):
    t = t.strip('<≤*')
    if re.fullmatch(r'\d{1,3}(\.\d{3})+(,\d+)?', t): t = t.replace('.', '')      # 1.581,47
    return float(t.replace(',', '.'))


def filas(pg, tol=3):
    W = sorted(pg.get_text('words'), key=lambda w: ((w[1] + w[3]) / 2, w[0])); F = []
    for w in W:
        y = (w[1] + w[3]) / 2
        if F and abs(F[-1][0] - y) <= tol: F[-1][1].append(w)
        else: F.append([y, [w]])
    return [(y, sorted(ws, key=lambda w: w[0])) for y, ws in F]


def por_columnas(ws, xn, cols, margen=16):
    """palabras de una fila → (nombre, {columna: valor}); cols = [(clave, x del centro)]"""
    r = {}
    for w in ws:
        if w[0] < xn or not NUM.match(w[4]): continue
        c = (w[0] + w[2]) / 2; k, x = min(cols, key=lambda q: abs(q[1] - c))
        if abs(x - c) <= margen and k not in r: r[k] = num(w[4])
    return ' '.join(w[4] for w in ws if w[0] < xn), r


SAL, FUERA = [], []
MAY = {'cbo': 'CBO', 'blt': 'BLT', 'bbq': 'BBQ', 'xxl': 'XXL', 'xl': 'XL', 'cbk': 'CBK', 'b.m.t.': 'B.M.T.'}


def limpia(n):
    n = re.sub(r'[®™*†‡©¤]|TM\b', '', n).split(' / ')[0]
    n = re.sub(r'\s+', ' ', n).strip(' .-/|')
    if n.isupper() and len(n) > 5: n = n.lower()
    n = ' '.join(MAY.get(p.lower(), p) for p in n.split(' '))
    return n[:1].upper() + n[1:]


def mete(c, n, k, p, h, g, ra=0, fi=0, s='', por100=True, liq=False):
    """por100: las cifras vienen por 100 g; si no, son de la unidad (y ra su peso, 0 si la cadena no lo da)"""
    n = limpia(n)
    if None in (k, p, h, g) or not n: FUERA.append((c, n, 'faltan cifras')); return
    x = 0
    if not por100:
        if ra: f = 100 / ra; k, p, h, g, fi = k * f, p * f, h * f, g * f, (fi or 0) * f
        else: x, ra = 1, 100
    e = 4 * p + 4 * h + 9 * g + 2 * (fi or 0)
    alcohol = re.search(r'cerveza|beer', n, re.I) and not re.search(r'sin', n, re.I)
    if not alcohol and abs(e - k) > max(12 if not x else 25, .2 * max(k, e)): FUERA.append((c, n, f'no cuadra: {k:.0f} kcal y sus macros suman {e:.0f}')); return
    if k > 905 and not x: FUERA.append((c, n, 'más de 905 kcal por 100 g')); return
    r = lambda v, d=2: round(v + 0.0, d)
    o = {'c': c, 'n': n, 'k': r(k), 'p': r(p), 'h': r(h), 'g': r(g), 'ra': r(ra, 1) if ra else 100, 's': s}
    if x: o['x'] = 1
    if liq: o['ml'] = 1
    if any(q['c'] == c and q['n'].lower() == n.lower() for q in SAL): return
    SAL.append(o)


def mcdonalds():
    SEC = {'sandwiches_principales': 'Hamburguesas', 'complementos_y_masxmenos': 'Para picar', 'bebidas': 'Bebidas', 'postres_y_helados': 'Postres', 'mccafe': 'Café y desayuno', 'ensaladas': 'Ensaladas',
           'happy_meal': 'Para picar', 'packs_para_compartir': 'Para picar'}
    J = D + '/mcd_todo.json'                                                # las fichas ya extraídas, en un solo archivo
    if not os.path.exists(J):
        T = []
        for f in sorted(glob.glob(D + '/mcd/*.html')):
            t = open(f, encoding='utf8').read(); i = t.find('id="__NUXT_DATA__"')
            if i < 0: continue
            i = t.find('>', i) + 1; d = json.loads(t[i:t.find('</script>', i)]); v = lambda i: d[i] if isinstance(i, int) and not isinstance(i, bool) and 0 <= i < len(d) else i
            T += [[os.path.basename(f), {k: v(w) for k, w in x.items() if re.match('title$|100g_|porcion_|nutritional_unit', k)}] for x in d if isinstance(x, dict) and '100g_valor_energetico_kcal' in x]
        json.dump(T, open(J, 'w', encoding='utf8'), ensure_ascii=False)
    for b, q in json.load(open(J, encoding='utf8')):
            s = next((t for z, t in SEC.items() if b.startswith(z)), ''); k1, kp = q['100g_valor_energetico_kcal'], q['porcion_valor_energetico_kcal']
            if k1 is None or q['100g_proteinas'] is None: continue
            t = re.sub(r'(McNuggets\D*?) (\d+)$', r'\1 (\2 unidades)', limpia(q['title'])); t = re.sub(r'(McBites) (\d+)$', r'\1 (\2 unidades)', t)
            ra = 100 * kp / k1 if k1 and kp else 0
            if k1 and ra: # con el peso de la proteína o los hidratos sale más fino cuando las calorías son pocas
                a, bb = max(((q['100g_' + z] or 0, q['porcion_' + z] or 0) for z in ('valor_energetico_kj', 'proteinas', 'hidratos_de_carbono', 'grasas')), key=lambda y: y[1])
                if a and bb: ra = 100 * bb / a
                if kp < 20:                                              # casi sin calorías: el peso no se puede sacar con dos cifras redondeadas
                    mete('mcd', t, kp, q['porcion_proteinas'] or 0, q['porcion_hidratos_de_carbono'] or 0, q['porcion_grasas'] or 0, 0, 0, s, por100=False); continue
            if re.search('hamburguesa|cheeseburger', t, re.I): s = 'Hamburguesas'
            if ra: k1 = 100 * kp / round(ra, 1)
            mete('mcd', t, k1, q['100g_proteinas'], q['100g_hidratos_de_carbono'], q['100g_grasas'], ra, q.get('100g_fibra') or 0, s, liq=(q.get('nutritional_unit') or 'g') == 'ml')


def burgerking():
    C = [('ra', 164), ('kj', 214), ('k', 263), ('g', 313), ('sat', 363), ('h', 414), ('az', 463), ('fi', 513), ('p', 562), ('sal', 612), ('na', 661)]
    S = {'Hamburguesas': 'Hamburguesas', 'Hamburguesas Sin Gluten': 'Hamburguesas', 'Hamburguesas Vegetales': 'Hamburguesas', 'Entrantes, Snacks y': 'Para picar', 'Ensaladas': 'Ensaladas', 'Bebidas': 'Bebidas',
         'Postres': 'Postres', 'Bases': 'Postres', 'Toppings': 'Postres', 'Siropes': 'Postres', 'Extras': 'Salsas y extras'}
    s = ''; T = re.compile(r'\((\d) (?:Carnes?|Filetes?)\)')
    for y, ws in filas(fitz.open(D + '/bkes.pdf')[0]):
        n, r = por_columnas(ws, 150, C)
        if len(r) < 4 or 'k' not in r:
            s = next((v for q, v in S.items() if n.startswith(q)), s); continue
        if s == 'Postres' and n.startswith(('Oreo', 'Kit Kat', 'Bolitas', 'Galleta', 'Conguitos', 'Huesitos', 'Pistacho', 'Maxibon', 'Chocolate', 'Fresa', 'Caramelo', 'Choco')): continue   # solo el topping, sin el helado
        n = n.split(' / ')[0].replace('(X24)', '(24 unidades)'); n = re.sub(r'\(?[xX](\d+)\)?', r'(\1 unidades)', n); n = T.sub(lambda m: f"({m.group(1)} {'carne' if m.group(1) == '1' else 'carnes'})", n)
        n = n.replace('®XXL', ' XXL').replace('Hamburger', 'Hamburguesa').replace('Carnes) / 3', '')
        mete('bk', n, r['k'], r.get('p', 0), r.get('h', 0), r.get('g', 0), r.get('ra', 0), r.get('fi', 0), s, por100=False, liq=s == 'Bebidas')


def kfc():
    X = [285, 322, 362, 401, 437, 474, 513, 548, 586, 623, 661, 697, 735, 771]; K = ['k', 'kp', 'p', 'pp', 'g', 'gp', 'sat', 'satp', 'h', 'hp', 'az', 'azp', 'sal', 'salp']
    def nombre(n):
        n = re.sub(r'^Menú (?=\d|para)', '', n); n = re.sub(r'\bCR\b', 'crujientes', n); n = re.sub(r'\bOR\b', 'receta original', n); n = re.sub(r'\bMitas\b|\bMixtas\b', 'mixtas', n)
        return re.sub(r'\s*\(\s*', ' (', n).replace('Fesh', 'Fresh').replace('Burguer', 'Burger')
    for i, pg in enumerate(fitz.open(D + '/kfc.pdf')):
        for y, ws in filas(pg):
            n, r = por_columnas(ws, 265, list(zip(K, X)))
            if not all(q in r for q in ('k', 'kp', 'p', 'g', 'h')) or len(n) < 3: continue
            m = re.sub(r'[*]', '', n).lower()
            s = ('Bebidas' if re.search(r'free|agua|kas |lipton|aquarade|pepsi|bifrutas|cerveza', m) else 'Salsas y extras' if re.match(r'salsa|mayonesa|ketchup', m) else 'Postres' if re.search(r'shake|sundae|helado|gofre|tarta|fresisuis|actimel|cookie|brownie', m)
                 else 'Ensaladas' if 'ensalada' in m else 'Hamburguesas' if re.search(r'burg|twister|wrap', m) else 'Pollo' if re.search(r'tiras|alitas|pollo|bucket|pieza|nugget|pop|share|cubo', m) else 'Para picar')
            ra = 100 * r['kp'] / r['k'] if r['k'] else 0
            if s == 'Bebidas': ra = {'gr': 500, 'me': 400, 'pe': 250}.get((re.search(r'(gr|me|pe)\w+$', m) or ['', ''])[1], 0)      # la hoja pone ahí los centilitros (50, 40, 25) como si fueran gramos
            if n.startswith('5 Aros'): continue                                                                                    # 15 g para cinco aros: errata de la hoja
            mete('kfc', nombre(n), r['k'], r['p'], r['h'], r['g'], ra, 0, s, liq=s == 'Bebidas')


def subway():
    C = [('ra', 205), ('kj', 226), ('k', 249), ('g', 266), ('sat', 281), ('h', 296), ('az', 311), ('fi', 325), ('p', 339), ('sal', 354), ('k1', 427)]; s = 'Bocadillos'; av = False
    for y, ws in filas(fitz.open(D + '/subes.pdf')[0]):
        n, r = por_columnas([w for w in ws if w[0] < 365 or 415 < w[0] < 436], 190, C, 8)
        if len(r) < 8:
            for q, z in (('Sub', 'Bocadillos'), ('Fans', 'Bocadillos'), ('Wrap', 'Bocadillos'), ('Ensalada', 'Ensaladas'), ('Snack', 'Para picar'), ('Postre', 'Postres'), ('Pan', 'Salsas y extras'), ('Salsa', 'Salsas y extras'), ('Extra', 'Salsas y extras'), ('Verdura', 'Salsas y extras'), ('Queso', 'Salsas y extras')):
                if n.startswith(q): s = z; av = n.startswith(('Sub', 'Fans'))
            continue
        if s == 'Bocadillos' and av and not re.search('sub|wrap', n, re.I): n = 'Sub ' + n + ' (15 cm)'
        mete('sub', n, r.get('k'), r.get('p'), r.get('h'), r.get('g'), 100 * r['k'] / r['k1'] if r.get('k1') and r.get('k') else r.get('ra', 0), r.get('fi', 0), s, por100=False)



def telepizza():
    s = 'Pizzas'
    d = fitz.open(D + '/tp.pdf'); C = [('k', 280), ('g', 316), ('sat', 364), ('h', 416), ('az', 469), ('p', 520), ('sal', 558)]
    for pg in list(d)[:2]:
        for y, ws in filas(pg):
            n, r = por_columnas([w for w in ws if not (250 < w[0] < 270)], 240, C, 12)
            if len(r) < 6:
                if n.isupper(): s = 'Pizzas' if n.startswith('PIZZA') else 'Postres' if n.startswith('POSTRE') else 'Bebidas' if n.startswith('BEBIDA') else 'Para picar'
                continue
            if s == 'Para picar' and re.search(r'aquarade|lipton|kas |pepsi|7up|agua|cerveza|mahou', n, re.I): s2 = 'Bebidas'
            else: s2 = 'Hamburguesas' if n.startswith('Hamburguesa') else s
            mete('tp', ('Pizza ' + n[:1].lower() + n[1:]) if s == 'Pizzas' and not n.lower().startswith('pizza') else n.replace('gocholate', 'chocolate'), r['k'], r['p'], r['h'], r['g'], 0, 0, s2)


def tacobell():
    C = [('ra', 262), ('k', 329), ('kj', 396), ('g', 462), ('sat', 529), ('h', 595), ('az', 661), ('p', 729), ('sal', 794)]
    for pg in list(fitz.open(D + '/tb2.pdf'))[1:]:
        LIN = set()
        for g in pg.get_drawings():
            for it in g['items']:
                if it[0] == 'l' and abs(it[1].y - it[2].y) < 1 and min(it[1].x, it[2].x) < 30 and max(it[1].x, it[2].x) > 120: LIN.add(round(it[1].y))
        F, L = [], []
        for y, ws in filas(pg, 2.5):
            n, r = por_columnas(ws, 245, C, 12)
            iz = [w for w in ws if w[0] < 142]; de = ' '.join(w[4] for w in ws if 142 <= w[0] < 245)
            if 'k' in r and 'p' in r and 'h' in r: F.append((y, de, r, 0))
            if iz and y > 70: L.append((y, ' '.join(w[4] for w in iz)))
        cortes = [0] + sorted(LIN) + [9999]; G = []
        for a, b in zip(cortes, cortes[1:]):
            fs = [f for f in F if a < f[0] <= b]; nom = ' '.join(z for y, z in L if a < y <= b)
            if fs and nom: G.append((nom, fs))
            elif fs: FUERA.append(('tb', str(len(fs)) + ' filas', 'sin nombre de producto'))
        for t, fs in G:
            for y, de, r, iz in fs:
                de = re.sub(r'\s+', ' ', de).lower(); t = t.replace('FANTA', 'Fanta'); n = limpia(t) + ((' (' + de + ')') if de and de != t.lower() else ''); m = n.lower()
                if t.lower() == 'extras': n = de; m = 'salsa ' + de
                s = 'Ensaladas' if m.startswith('ensalada') else 'Tacos y burritos' if m.startswith(('beef star', 'crunchywrap', 'burrito', 'taquito')) else 'Bebidas' if re.search(r'pepsi|coca|nestea|fanta|aquarius|lipton|7 ?up|kas |agua|red bull|cerveza|zumo|limonada|refresco|caf[eé]|margarita|mountain|aquarade|sol\b|desperados', m) else 'Postres' if re.search(r'churro|helado|brownie|cookie|galleta|donut|sundae|dulce|volc[aá]n|choco|tarrina|creamy|cono|canela', m) else 'Para picar' if re.search(r'nacho|patata|fries|jalape|alita|nugget|bites|tiras|cheesy snack|roll up', m) else 'Salsas y extras' if re.search(r'salsa|guacamole$|crema|extra|queso \(|topping', m) else 'Tacos y burritos'
                mete('tb', n, r['k'], r['p'], r['h'], r['g'], r.get('ra', 0), 0, s)


def starbucks():
    C = [('kj', 368), ('k', 424), ('g', 481), ('sat', 540), ('h', 596), ('az', 654), ('p', 712), ('sal', 768)]
    beb = re.compile(r'latte|cappu|mocha|frapp|americano|espresso|\bt[eé] |\btea\b|refresh|cold brew|macchiato|flat white|chocolate caliente|\bagua |zumo|kombucha|pellegrino|\bleche\b|cortado|smoothie|juice|limonada|shot|solán|coffee|chai|matcha', re.I)
    for pg in list(fitz.open(D + '/sbx.pdf'))[1:]:
        for y, ws in filas(pg):
            n, r = por_columnas(ws, 335, C, 18)
            if len(r) < 7: continue
            if not r['k'] or re.search(r'can/|/bal|/isp|\bnr\b|caja|islapt|CAN/', n, re.I): continue                       # referencias internas de Canarias y Baleares
            n = re.sub(r'^SW ', 'Sándwich ', n); n = re.sub(r'^Nw ', '', n); n = re.sub(r'\bS/G\b', 'sin gluten', n); n = n.replace('s/azúcar', 'sin azúcar').replace('Goumet', 'Gourmet').replace('Salty30 grs', 'Salty 30 g').replace(' @ ', ' con ').replace('Jamón&Manchego', 'jamón y manchego').replace('tom rall', 'tomate rallado').replace('frutos rojo', 'frutos rojos').replace('m&m', 'mantequilla y mermelada')
            n = re.sub(r'(\d+) ?grs?\b\.?', r'\1 g', n); n = n.replace('c/M&M', 'con mantequilla y mermelada').replace('con M&M', 'con mantequilla y mermelada').replace('M & Mermelada', 'con mantequilla y mermelada').replace('s/g', 'sin gluten').replace(' c/', ' con ')
            mete('sbx', n, r['k'], r['p'], r['h'], r['g'], 0, 0, 'Bebidas' if beb.search(n) and not re.search(r'cookie|muffin|cake|tostada|croissant|bagel|panini|sandwich|yogur|donut|loaf|mollete|moneda|palomitas|bocadillo|ensalada|chocobyte|cruffin', n, re.I) else 'Café y desayuno', por100=False)


def fiveguys():
    K = ['kjp', 'kp', 'gp', 'satp', 'hp', 'azp', 'fip', 'pp', 'salp', 'kj', 'k', 'g', 'sat', 'h', 'az', 'fi', 'p', 'sal']; X = [138, 162, 186, 211, 235, 259, 283, 308, 333, 357, 381, 405, 429, 453, 477, 502, 526, 551]
    for pg in fitz.open(D + '/fg.pdf'):
        if 'VALORES TÍPICOS POR PORCIÓN' not in pg.get_text().replace('\n', ' ') and 'PORCIÓN' not in pg.get_text(): continue
        R, T, s = [], [], ''
        for y, ws in filas(pg, 2):
            n, r = por_columnas(ws, 125, list(zip(K, X)), 10)
            if n: T.append((y, n))
            if len(r) >= 16: R.append((y, r))
        for i, (y, r) in enumerate(R):
            cerca = [(ty, t) for ty, t in T if abs(ty - y) < 16 and not t.isupper() and min(R, key=lambda q: abs(q[0] - ty))[0] == y]
            n = ' '.join(t for _, t in sorted(cerca)).replace('Sándwich pequeño', 'Sándwich pequeño')
            if not n or not r.get('k'): continue
            ap = next((t for ty, t in reversed(T) if ty < y and t.isupper() and len(t) > 3), ''); n = re.sub(r'^.*Base de', 'Base de', n); m = n.lower()
            if ap.startswith('CARNE'): n = {'hamburguesa de vacuno': 'Carne de hamburguesa (una)', 'perrito de vacuno': 'Salchicha de perrito (sola)'}.get(m, n); m = n.lower()
            if r['kp'] > 1.2 * r['k'] and ('BATIDO' in ap or 'MIX' in ap) and 'base' not in m: continue                    # la hoja lleva ahí las dos columnas cambiadas
            if 'huevo' in m and 'cacahuetes' in m: n, m = 'Huevo', 'huevo'
            if m.startswith('wrap de lechuga'): n = 'Wrap de lechuga'
            s = 'Salsas y extras' if ap.startswith(('CARNE', 'PANES', 'TOPP')) else 'Postres' if 'BATIDO' in ap or 'MIX' in ap else 'Hamburguesas' if 'hamburg' in m or 'cheeseb' in m else 'Bocadillos' if re.search(r'perrito|sándwich|blt|wrap', m) else 'Para picar' if re.search(r'patatas|mini|pequeñ|median|grande|hash|cacahuete', m) else 'Bebidas' if re.search(r'latte|capp|flat|americano|espresso|\btea\b|batido', m) else 'Salsas y extras'
            if m in ('mini', 'pequeñas', 'medianas', 'grandes'): n = 'Patatas ' + m; s = 'Para picar'
            mete('fg', n, r['k'], r['p'], r['h'], r['g'], 100 * r['kp'] / r['k'], r.get('fi', 0), s)


SEC_TH = {}


def timhortons():
    C = [('ra', 156), ('kj', 201), ('k', 247), ('g', 285), ('sat', 325), ('h', 367), ('az', 406), ('fi', 450), ('p', 496), ('sal', 528), ('na', 553)]; s = ''
    for pg in fitz.open(D + '/tim.pdf'):
        for y, ws in filas(pg, 2.5):
            n, r = por_columnas(ws, 143, C, 13)
            if len(r) < 8 or 'k' not in r:
                if n.isupper() and len(n) > 3 and len(ws) < 7: s = n
                continue
            m = re.match(r'(.*?) ?(\d+)$', n)
            if m and not r.get('ra'): n, r['ra'] = m.group(1), float(m.group(2))
            if not n: continue
            pre = {'MINI CROISSANT': 'Mini croissant', 'CROISSANT': 'Croissant', 'PALMERITAS': 'Palmeritas', 'WRAPS': 'Wrap', 'FOCCACCIA': 'Focaccia', 'BAGEL': 'Bagel'}.get(s)
            if pre and not n.lower().startswith(pre.lower()): n = pre + ' ' + n[:1].lower() + n[1:]
            n = n.replace('Frambruesa', 'Frambuesa').replace('Coffe ', 'Coffee ').replace('Cinamon', 'Cinnamon'); n = re.sub(r' (XS|S|M|L)$', r' (\1)', n); SEC_TH.setdefault(s, []).append(n); beb = re.search(r'CAF|BEBID|FR[IÍ]|LATTE|T[EÉ]|CHOCOLATE|SMOOTH|ICED|REFR', s) and not re.search(r'TIMBIT|DONUT|DESAY|SANDW|BOLL', s)
            mete('tim', n, r['k'], r.get('p', 0), r.get('h', 0), r.get('g', 0), r.get('ra', 0), r.get('fi', 0), 'Bebidas' if beb else 'Postres' if re.search(r'TIMBIT|DONUT|BERLI|MUFFIN|COOKIE|DULCE|BOLL', s) else 'Bocadillos' if re.search(r'SANDW|S[ÁA]NDW|BAGEL|WRAP|SALAD', s) else 'Café y desayuno', por100=False, liq=bool(beb))


def popeyes():
    C = [('ra', 291), ('k', 350), ('kj', 407), ('p', 452), ('h', 492), ('az', 528), ('fi', 565), ('g', 603), ('sat', 641), ('na', 681), ('sal', 721)]; s = ''; sub = ''
    for y, ws in filas(fitz.open(D + '/plk.pdf')[0], 2.5):
        n, r = por_columnas(ws, 270, C, 14)
        if len(r) < 8:
            if n and n.isupper(): sub = n
            continue
        q = sub.lower(); t = re.sub(r'^(\d+) (piezas?|unidad(?:es)?|uds?)$', lambda m: f"{q} ({m.group(1)} {'unidad' if m.group(1) == '1' else 'unidades'})", n.lower())
        t = re.sub(r'^b&j\b', "Ben & Jerry's", t).replace('piezas clásicas', 'piezas de pollo clásicas').replace('lousiana', 'louisiana')
        s = 'Pollo' if re.search(r'pieza|tiras|alitas|nugget|pollo|popcorn', q) else 'Hamburguesas' if re.search(r'sandwich|burger|s[aá]ndw|wrap', q) else 'Bebidas' if 'bebida' in q else 'Postres' if re.search(r'postre|helado|sundae|shake', q) else 'Para picar'
        mete('plk', t, r.get('k'), r.get('p'), r.get('h'), r.get('g'), r.get('ra', 0), r.get('fi', 0), s, por100=False, liq=s == 'Bebidas')


PIZZAS = {'dom': [(173282, 'de queso, masa clásica'), (172043, 'de queso, masa fina'), (173283, 'de queso, masa gruesa'), (172044, 'pepperoni, masa clásica'), (170370, 'pepperoni, masa fina'), (172045, 'pepperoni, masa gruesa'),
                  (170766, 'de salchicha, masa clásica'), (170371, 'de salchicha, masa fina'), (170767, 'de salchicha, masa gruesa'), (172046, 'Extravaganzza, masa clásica')],
          'ph': [(173290, 'de queso, masa clásica'), (172051, 'de queso, masa fina'), (173291, 'de queso, masa pan'), (170774, 'de queso, borde relleno'), (172052, 'pepperoni, masa clásica'), (170369, 'pepperoni, masa fina'), (172053, 'pepperoni, masa pan'),
                 (170769, 'de salchicha, masa clásica'), (170768, 'de salchicha, masa fina'), (170372, 'de salchicha, masa pan'), (172054, 'Super Supreme, masa clásica'), (172040, 'mediana de queso, masa clásica'), (172041, 'mediana de queso, masa pan'),
                 (172042, 'mediana de queso, masa fina'), (173279, 'mediana pepperoni, masa clásica'), (173280, 'mediana pepperoni, masa pan'), (173281, 'mediana Super Supreme, masa clásica')],
          'pj': [(173284, 'de queso, masa original'), (173287, 'de queso, masa fina'), (173285, 'pepperoni, masa original'), (173286, 'The Works, masa original')],
          'lc': [(172047, 'de queso, masa clásica'), (173289, 'de queso, masa fina'), (172050, 'de queso, masa gruesa'), (172048, 'pepperoni, masa clásica'), (173288, 'pepperoni, masa gruesa'), (172049, 'de carne y verduras, masa clásica')]}
OTROS = [('ph', 170789, 'Palito de pan con parmesano y ajo', 0, 'Para picar'), ('wen', 170722, 'Classic Single sin queso', 0, 'Hamburguesas'), ('wen', 170322, 'Classic Single con queso', 0, 'Hamburguesas'), ('wen', 170325, 'Classic Double con queso', 0, 'Hamburguesas'),
         ('wen', 170772, "Dave's Hot 'N Juicy Single", 0, 'Hamburguesas'), ('wen', 170784, 'Double Stack con queso', 0, 'Hamburguesas'), ('wen', 170323, 'Jr. Hamburger', 0, 'Hamburguesas'), ('wen', 170324, 'Jr. Cheeseburger', 0, 'Hamburguesas'),
         ('wen', 170723, 'Sándwich de pollo Homestyle', 0, 'Pollo'), ('wen', 170724, 'Sándwich de pollo a la plancha Ultimate', 0, 'Pollo'), ('wen', 170725, 'Nuggets de pollo (5 unidades)', 0, 'Pollo'), ('wen', 170725, 'Nuggets de pollo (10 unidades)', 1, 'Pollo'),
         ('wen', 170726, 'Patatas fritas (pequeñas)', 1, 'Para picar'), ('wen', 170726, 'Patatas fritas (medianas)', 2, 'Para picar'), ('wen', 170726, 'Patatas fritas (grandes)', 3, 'Para picar'), ('wen', 170326, 'Frosty (pequeño)', 1, 'Postres'), ('wen', 170326, 'Frosty (mediano)', 2, 'Postres'),
         ('cfa', 170790, 'Sándwich de pollo', 0, 'Pollo'), ('cfa', 170303, 'Chick-n-Strips (4 tiras)', 1, 'Pollo'), ('cfa', 170304, 'Hash browns', 1, 'Para picar'), ('tgi', 169014, 'Solomillo clásico (10 oz)', 0, 'Carnes'), ('tgi', 169019, 'Tiras de pollo empanadas', 0, 'Pollo'),
         ('tgi', 169832, 'Gambas empanadas', 0, 'Para picar'), ('tgi', 169833, 'Patatas fritas', 0, 'Para picar'), ('tgi', 169834, 'Mozzarella frita', 1, 'Para picar'), ('tgi', 169835, 'Macarrones con queso (menú infantil)', 1, 'Para picar')]


def estadosunidos():
    U = json.load(open(D + '/usa.json'))            # {fdc_id: {k,p,h,g,f (por 100 g), r: [(cantidad, medida, gramos)]}}, sacado de food_nutrient.csv y food_portion.csv de SR Legacy
    for c, L in PIZZAS.items():
        for i, n in L: o = U[str(i)]; mete(c, 'Pizza ' + n + ' (porción)', o['k'], o['p'], o['h'], o['g'], o['r'][0][2], o.get('f', 0), 'Pizzas')
    for c, i, n, j, s in OTROS: o = U[str(i)]; mete(c, n, o['k'], o['p'], o['h'], o['g'], o['r'][j][2], o.get('f', 0), s)


for f in (mcdonalds, burgerking, kfc, subway, telepizza, tacobell, starbucks, fiveguys, timhortons, popeyes, estadosunidos):
    a = len(SAL)
    try: f()
    except Exception as e: print('!!', f.__name__, type(e).__name__, e)
    print(f'{f.__name__:12} {len(SAL) - a}')
# últimos retoques: filas que la propia hoja trae mal y nombres propios
MAL = {('sub', 'Sub Chipotle Chicken Bites (15 cm)'), ('fg', 'Trozos de galleta Oreo'), ('fg', 'Americano solo'), ('bk', 'King Mix')}      # repetida, 113 kcal por 100 g de galleta, 850 g de café y 6 g de mezcla
SAL[:] = [o for o in SAL if (o['c'], o['n']) not in MAL]
PROPIOS = ['Popeyes', 'Creole', 'Lotus Biscoff', 'Oreo', 'Filipinos', 'Lacasitos', 'Mardi Gras', 'Nola', 'Soul', 'Buffalo', 'Louisiana', 'Danonino', 'César']
for o in SAL:
    if o['c'] == 'plk':
        n = o['n'].replace('maiz', 'maíz').replace('Petalos', 'Pétalos').replace('caesar', 'césar').replace('ketchup', 'kétchup')
        if n.startswith('The '): n = n.title().replace("’N", "’n")
        for q in PROPIOS: n = re.sub(r'\b' + q + r'\b', q, n, flags=re.I)
        o['n'] = n.replace('Bbq', 'BBQ'); o['s'] = 'Ensaladas' if re.search('ensalada|salad', n, re.I) else 'Salsas y extras' if n.startswith(('Dip', 'Bolsita')) else o['s']
    if o['c'] == 'fg' and o['n'] in ('Chocolate', 'Fresa', 'Caramelo salado', 'Pistacho', 'Mantequilla de cacahuete', 'Nata montada', 'Iced coffee', 'Galleta Biscoff triturada', "Reese's Peanut Butter Cups"): o['n'] = 'Extra de batido: ' + o['n'][0].lower() + o['n'][1:] if not o['n'].startswith('Reese') else 'Extra de batido: ' + o['n']
    if o['c'] == 'kfc': o['n'] = o['n'].replace('Bucket para 3 per. (9 piezasCruji)', 'Bucket para 3 (9 piezas crujientes)')
    if o['c'] == 'sub': o['n'] = re.sub(r' (y|de)$', '', o['n'])
if ver: print(SEC_TH)
print('fuera', len(FUERA)); [print('  -', *q) for q in FUERA[:400 if ver else 0]]
if ver:
    for o in SAL: print(o['c'], '|', o['n'], '|', o['s'], '|', o['k'], o['p'], o['h'], o['g'], '|', o['ra'], 'sin peso' if o.get('x') else round(o['k'] * o['ra'] / 100))
json.dump({'cadenas': {k: {'n': v[0], 'url': v[1], 'fecha': v[2], **({'us': 1} if k in EEUU else {})} for k, v in CADENAS.items()}, 'al': SAL}, open(os.path.join(web, 'datos', 'cadenas.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print(len(SAL), 'productos en datos/cadenas.json')
