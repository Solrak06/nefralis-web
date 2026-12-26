"""Productos de supermercado con marca, de Open Food Facts (licencia ODbL: hay que citarlo y la tabla derivada se publica con la misma licencia).

1) python herramientas/super.py bajar SALIDA.ndjson   lee al vuelo el volcado oficial (1,5 GB, no se guarda) y deja solo lo vendido en España
2) python herramientas/super.py SALIDA.ndjson        limpia, quita repetidos y escribe datos/super.json, de más a menos consultado

De cada producto: [nombre, marca, kcal, proteína, hidratos, grasa (por 100 g), gramos de la ración (0 si no se sabe), grupo].
Se descarta: sin los cuatro datos, macros que suman más de 105 g, calorías que no cuadran con sus macros, nombres que no están en
castellano y repetidos (misma marca y mismo nombre: queda el más consultado).
"""
import collections, json, os, re, sys, time, unicodedata
aqui = os.path.dirname(os.path.abspath(__file__)); web = os.path.dirname(aqui)
U = 'https://static.openfoodfacts.org/data/en.openfoodfacts.org.products.csv.gz'
Q = ['code', 'product_name', 'generic_name', 'quantity', 'product_quantity', 'brands', 'brands_tags', 'categories_tags', 'main_category', 'countries_tags', 'serving_size', 'serving_quantity', 'unique_scans_n',
     'completeness', 'energy-kcal_100g', 'proteins_100g', 'carbohydrates_100g', 'fat_100g', 'fiber_100g', 'sugars_100g', 'saturated-fat_100g', 'salt_100g', 'alcohol_100g']


def bajar(sal):
    import urllib.request, zlib
    r = urllib.request.urlopen(urllib.request.Request(U, headers={'User-Agent': 'FoodCatalogBuilder/1.0'}), timeout=60)
    z = zlib.decompressobj(31); resto = b''; ix = None; ok = 0
    with open(sal, 'w', encoding='utf8') as f:
        while b := r.read(1 << 20):
            L = (resto + z.decompress(b)).split(b'\n'); resto = L.pop()
            if ix is None:
                cab = [c.decode() for c in L.pop(0).split(b'\t')]; ix = [(q, cab.index(q)) for q in Q if q in cab]; ip, ik = cab.index('countries_tags'), cab.index('energy-kcal_100g')
            for l in L:
                if b'en:spain' not in l: continue
                c = l.split(b'\t')
                if len(c) > ik and b'en:spain' in c[ip] and c[ik]: f.write(json.dumps({q: c[i].decode('utf8', 'replace') for q, i in ix if i < len(c) and c[i]}, ensure_ascii=False) + '\n'); ok += 1
    print(ok, 'productos de España')


sin = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')
clave = lambda s: re.sub(r'[^a-z0-9]+', ' ', sin(s)).strip()
# el orden manda: el primero que encaja decide (de lo concreto a lo general)
GRUPOS = [('Bebidas', r'beverage|drink|water|juice|soda|beer|wine|coffee|tea-|teas|infusion|plant-based-milk|milk-substitute|almond-milk|oat-milk|soy-milk'), ('Huevos', r'\beggs?\b'),
          ('Comida rápida y preparados', r'meals|pizza|sandwich|soup|prepared|ready|frozen-dish|croquet|nugget|lasagn|sushi|crisps|chips|snacks-sal|salty-snack|appetizer|dips|hummus|gazpacho'),
          ('Lácteos', r'dair|cheese|yogh?urt|milk|kefir|cream|quark|skyr'), ('Pescado y marisco', r'fish|seafood|tuna|salmon|sardin|mussel|shrimp|prawn|squid|anchov|surimi'),
          ('Dulces y postres', r'biscuit|cookie|chocolate|cand|dessert|cake|sweet-snack|confection|ice-cream|pastr|jam|honey|sugar|sweet-spread|bar|viennoiser|turr|puddin'),
          ('Carnes y aves', r'meat|ham|sausage|poultry|chicken|beef|pork|turkey|charcuter|cured|bacon|salami|chorizo'),
          ('Frutos secos y grasas', r'nuts|almond|peanut|seed|oils?\b|olive-oil|fats|butter|margarin|avocado'), ('Legumbres', r'legume|pulse|lentil|chickpea|bean|tofu|soy'),
          ('Cereales, pan y féculas', r'cereal|bread|pasta|rice|flour|oat|muesli|granola|noodle|cracker|toast|potato|tortilla|couscous|quinoa|flake'),
          ('Salsas, especias y otros', r'sauce|condiment|spice|mayonnaise|ketchup|vinegar|dressing|mustard|seasoning|supplement|protein-powder|sweetener|broth|stock'),
          ('Frutas', r'fruit|berr|apple|banana|orange'), ('Verduras', r'vegetable|tomato|salad|olive|mushroom|pickle|gherkin|corn|plant-based')]
POR_NOMBRE = [('Huevos', r'\bhuevos?\b(?! de chocolate| kinder)'), ('Bebidas', r'\bbebida|refresco|zumo|cerveza|agua (?:mineral|con gas)|\bte (?:verde|negro|helado)|cafe\b|batido|kombucha|isotonic'), ('Comida rápida y preparados', r'pizza|croqueta|lasana|empanad|nugget|tortilla de patata|ensaladilla|patatas fritas|canelon|gazpacho|salmorejo|hummus|nachos|sandwich'),
              ('Pescado y marisco', r'\batun|salmon|merluza|bacalao|sardin|mejillon|gamba|langostin|caballa|anchoa|boqueron|surimi|calamar|berberecho'), ('Carnes y aves', r'jamon|pechuga|pollo|pavo|lomo|chorizo|salchich|fuet|bacon|ternera|cerdo|hamburguesa|mortadela|cecina|morcilla'),
              ('Dulces y postres', r'galleta|chocolat|helado|bizcocho|magdalena|mermelada|natillas|flan|\bmiel\b|croissant|donut|turron|caramelo|gominola|barrita|tarta|gofre|palmera'), ('Lácteos', r'leche|yogur|queso|kefir|requeson|cuajada|skyr|nata\b|mozzarella|griego|batido de queso'),
              ('Frutos secos y grasas', r'almendra|nuez|nueces|cacahuete|pistacho|anacardo|avellana|pipas|aceite|mantequilla|margarina|semillas|chia'), ('Legumbres', r'lenteja|garbanzo|alubia|judias (?:blancas|pintas)|tofu|soja texturizada|heura|tempeh'),
              ('Cereales, pan y féculas', r'\bpan\b|arroz|pasta|espagueti|macarron|avena|copos|cereales|muesli|granola|harina|tostad|tortitas|tortillas? de|cuscus|quinoa|fideos|biscote|picos'),
              ('Salsas, especias y otros', r'salsa|tomate frito|mayonesa|ketchup|mostaza|alioli|vinagre|caldo|proteina|whey|creatina|edulcorante|especia|sirope'), ('Frutas', r'manzana|platano|naranja|fresa|pina\b|melocoton|mango|arandano|fruta'), ('Verduras', r'espinaca|brocoli|tomate|lechuga|ensalada|verdura|maiz|aceituna|champinon|pimiento|zanahoria|esparrago|pepinillo|menestra|judias verdes|guisante')]
GR = ['Carnes y aves', 'Pescado y marisco', 'Huevos', 'Lácteos', 'Cereales, pan y féculas', 'Legumbres', 'Verduras', 'Frutas', 'Frutos secos y grasas', 'Platos caseros', 'Cocina del mundo', 'Comida rápida y preparados', 'Dulces y postres', 'Bebidas', 'Salsas, especias y otros']
# marcas que solo existen o etiquetan aquí: de sus nombres sale el vocabulario con el que se reconoce el castellano
DE_AQUI = re.compile(r'hacendado|mercadona|eroski|consum|bonarea|dia\b|alipende|eliges|alteza|hiper ?dino|coviran|froiz|alimerka|el ?pozo|campofrio|gallina blanca|dulcesol|gullon|central lechera|pascual|carbonell|cuetara|calvo|covap|ifa|condis|unide|spar|la sirena')
AJENAS = set('de du des le la les et au aux avec und mit der die das ohne von the and with of in no il di con al com sem'.split()) - set('de la con al no'.split())
NO_ES = re.compile(r"\b(?:avec|lait|fromage|poulet|jambon|beurre|chocolat|noir|aux?|sans|sucre|eau|huile|pommes?|legumes|milch|kase|mit|ohne|und|brot|zucker|schokolade|with|and|milk|cheese|chicken|bread|sugar|water|latte|formaggio|senza|della|queijo|leite|frango|com|sem|pao|amb|sense|llet|formatge|pernil|pollastre|oli|ous|suc|nata muntada|xocolata|galetes|melk|kaas|z|ze|i|dla|mleko|et|du|des|les|l|d|aus|fur|bio-|vollkorn)\b")


def nombre(t, marca):
    t = re.sub(r'&quot;|&amp;|&#\d+;|[®™©"“”«»*_]', ' ', t); t = re.sub(r'\([^)]*(?:\d|kcal|ean)[^)]*\)', ' ', t)
    t = re.sub(r'\b\d+([.,]\d+)?\s*(?:x\s*\d+)?\s*(?:g|gr|grs|gramos|kg|ml|cl|l|litros?|uds?|unidades|u|pack|sobres|lonchas)\b\.?', ' ', t, flags=re.I)
    for m in sorted({marca, *re.split(r'[ ,]+', marca)}, key=len, reverse=True):
        if len(m) > 3 and len(clave(t).split()) > len(clave(m).split()) + 0:
            q = re.sub(r'\b' + re.escape(m) + r'\b', ' ', t, flags=re.I)
            if len(clave(q)) > 3: t = q
    t = re.sub(r'\s+', ' ', t).strip(' .,-–|/:;')
    may = sum(c.isupper() for c in t); let = sum(c.isalpha() for c in t) or 1
    if may / let > .45 or t.istitle(): t = t.lower()
    elif len(t.split()) > 2 and sum(w[:1].isupper() for w in t.split()) > len(t.split()) * .6: t = t.lower()
    t = re.sub(r'\b(0|1|2|3) %', r'\1 %', t)
    return t[:1].upper() + t[1:]


def leer(ent):
    """primera pasada (lenta): solo cifras completas y coherentes; se guarda al lado para poder afinar los nombres sin releerlo todo"""
    import pickle
    C = ent + '.pkl'
    if os.path.exists(C) and os.path.getmtime(C) > os.path.getmtime(ent): return pickle.load(open(C, 'rb'))
    num = lambda d, k: float(d.get(k) or 0); D = []; cero = collections.Counter()
    for l in open(ent, encoding='utf8'):
        d = json.loads(l)
        if not all(k in d for k in ('energy-kcal_100g', 'proteins_100g', 'carbohydrates_100g', 'fat_100g', 'product_name')) or not d.get('brands'): cero['faltan datos'] += 1; continue
        try: k, p, h, g, fi, al = (num(d, q) for q in ('energy-kcal_100g', 'proteins_100g', 'carbohydrates_100g', 'fat_100g', 'fiber_100g', 'alcohol_100g'))
        except ValueError: cero['cifra ilegible'] += 1; continue
        if min(k, p, h, g) < 0 or k > 905 or p + h + g > 105: cero['imposible'] += 1; continue
        e = 4 * p + 4 * h + 9 * g + 2 * fi
        if abs(e - k) > max(14, .16 * max(e, k)) and not (al and abs(e + 5.6 * al - k) < 20): cero['no cuadra'] += 1; continue
        try: ra = float(d.get('serving_quantity') or 0)
        except ValueError: ra = 0
        D.append((d['product_name'], d['brands'], k, p, h, g, ra if 4 <= ra <= 600 and ra != 100 else 0, d.get('categories_tags', '').replace('en:plant-based-foods-and-beverages', ''), int(num(d, 'unique_scans_n')), num(d, 'completeness')))
    print('leidos', len(D), dict(cero), flush=True); pickle.dump(D, open(C, 'wb')); return D


# una misma marca escrita de muchas maneras
IGUAL = [(r'^carrefour|carrefour$|carrefou$', 'Carrefour'), (r'^dia( |$)|^supermercados dia', 'Dia'), (r'gullon', 'Gullón'), (r'^eroski', 'Eroski'), (r'^consum( |$)', 'Consum'), (r'mercadona', 'Mercadona'), (r'hacendado', 'Hacendado'), (r'^coca ?cola', 'Coca-Cola'),
         (r'chocolates valor|^valor$', 'Valor'), (r'pascual$|pascual s', 'Pascual'), (r'^kellogg', "Kellogg's"), (r'^danone', 'Danone'), (r'^nestle', 'Nestlé'), (r'^mondelez', 'Mondelez'), (r'el ?pozo', 'ElPozo'), (r'argal', 'Argal'), (r'campofrio', 'Campofrío'), (r'cuetara', 'Cuétara'),
         (r'^ferrero', 'Ferrero'), (r'^auchan|alcampo', 'Auchan'), (r'^lidl', 'Lidl'), (r'^aldi', 'Aldi'), (r'central lechera asturiana|capsa', 'Central Lechera Asturiana'), (r'dulcesol', 'Dulcesol'), (r'^bimbo', 'Bimbo'), (r'casa tarradellas', 'Casa Tarradellas'), (r'gallina blanca', 'Gallina Blanca'),
         (r'^gallo|pastas gallo', 'Gallo'), (r'bon ?area', 'bonÀrea'), (r'don simon', 'Don Simón'), (r'^calvo', 'Calvo'), (r'oetker', 'Dr. Oetker'), (r'eckes|granini', 'Granini'), (r'^hiper ?dino', 'HiperDino'), (r'el corte ingles', 'El Corte Inglés'), (r'^barilla', 'Barilla'), (r'^heinz', 'Heinz'), (r'^pepsi', 'Pepsi')]
CADENA = re.compile(r'mcdonald|burger king|^kfc|kentucky|starbucks|telepizza|taco bell|five guys|tim hortons|popeyes|subway|domino')      # de estas ya se tienen las cifras oficiales
SOSO = set('original zero light classic clasico clasica natural white blanco negro cero max plus mini maxi extra bio eco'.split())
INGLES = re.compile(r"\b(?:dark|cashews?|yogh?urts? with|yoghurt|peanut|butter|wheat|whole|wholemeal|crunchy|blueberry|strawberry|crispy|rice|brown|nuts|fruits?|oats|pumpkin|ginger|honey|energy bar|protein bars?|special|spicy|pure|organic|integrale|greek|style|sweet|salted|roasted|free|slices|cream cheese|spread|morango|preto|flocos|aveia|fiambre de peru|iogurte|bolachas?|azeite|arroz carolino|tomaten|kartoffel|erdnuss|haferflocken|joghurt|nudeln|natur|amande|noisettes?|biologique|citron|fraise|farine|riz|entier|bouillon|lardons|chevre|moutarde|miele|olive|biscotti|cereali|sugo|riso|zuppa)\b")
FLOJO = [(r'^(?:almendra|nuez|nueces|cacahuete|pistacho|anacardo|avellana|pipas|100% cacahuete|crema de cacahuete)', 400), (r'^aceite', 700), (r'^galletas? ', 300), (r'^(?:chocolate negro|chocolate con leche|turron)', 330), (r'^(?:mantequilla|margarina)', 230)]


def limpiar(ent):
    t0 = time.time(); D = []; voc = collections.Counter(); escr = collections.defaultdict(collections.Counter); quit_ = collections.Counter()
    for n0, br, k, p, h, g, ra, cat, s, c in leer(ent):
        marca = re.sub(r'[, ]+(?:s\.? ?(?:a|l)\.?(?: ?u\.?)?|s\.? ?coop\.?.*|gmbh.*|kg|ltd|limited|company|nv|b\.?v\.?|iberica s.*|espana|spain)\.?$', '', re.split(r'\s*[,;/|]\s*', br.strip())[0], flags=re.I).strip()[:26]
        mk = clave(marca); marca = next((m for r_, m in IGUAL if re.search(r_, mk)), marca); mk = clave(marca)
        if not mk or CADENA.search(mk): quit_['sin marca o cadena'] += 1; continue
        n = nombre(n0.split(' / ')[0], marca); n = re.sub(r'\b[A-ZÁÉÍÓÚÑ]{4,}\b', lambda m: m.group(0).lower(), n); n = re.sub(r'\buht\b', 'UHT', n, flags=re.I); n = n[:1].upper() + n[1:]; nk = clave(n)
        if nk and set(nk.split()) <= SOSO: n = marca + ' ' + n[:1].lower() + n[1:]; nk = clave(n)
        if not 4 <= len(n) <= 60 or not re.search(r'[a-z]{3}', nk): quit_['nombre inutil'] += 1; continue
        if k < 3 and not re.search(r'agua|refresco|zero|cola|te |infusion|cafe|edulcorante|bebida|vinagre|gelatina|sal ', nk + ' '): quit_['sin calorias'] += 1; continue
        if any(re.search(r_, nk) and k < m for r_, m in FLOJO): quit_['cifra de una racion'] += 1; continue
        ps = [w for w in nk.split() if len(w) > 2]; aqui_ = bool(DE_AQUI.search(mk)); escr[mk][marca] += 1
        if aqui_: voc.update(set(ps))
        D.append((mk, nk, n, k, p, h, g, ra, cat, s, c, ps, aqui_))
    ES = set()                      # vocabulario: palabras de nuestros alimentos y de las marcas de aquí que se repiten
    for f in ('alimentos.json', 'alimentos_extra.json', 'alimentos_platos.json', 'alimentos_espana.json'):
        x = json.load(open(os.path.join(web, 'datos', f), encoding='utf8')); x = x if isinstance(x, list) else x['nuevos']
        for a in x: ES |= {w for w in clave(' '.join([a['n'], *a.get('al', [])])).split() if len(w) > 2}
    ES |= {w for w, v in voc.items() if v >= 4}; ES -= AJENAS; M = {}
    for mk, nk, n, k, p, h, g, ra, cat, s, c, ps, aqui_ in D:
        if NO_ES.search(nk) or INGLES.search(nk) or not ps or sum(w in ES or w in mk for w in ps) / len(ps) < (.5 if aqui_ else .67): quit_['otro idioma'] += 1; continue
        q = ('hacendado' if mk == 'mercadona' else mk, ' '.join(sorted(set(nk.split())))); pts = s * 3 + c * 4 + (2 if aqui_ else 0) + (1 if ra else 0) + (3 if mk == 'hacendado' else 0)
        if q in M:
            quit_['repetido'] += 1
            if M[q][0] >= pts: continue
        gr = next((G for G, r_ in POR_NOMBRE if re.search(r_, nk)), None) or next((G for G, r_ in GRUPOS if re.search(r_, cat)), None)
        if not gr: quit_['sin grupo'] += 1; continue
        M[q] = (pts, n, mk, k, p, h, g, ra, gr)
    L = sorted(M.values(), key=lambda x: -x[0]); print(len(L), 'validos', dict(quit_), flush=True)
    def buena(mk):                  # la forma más usada de escribir la marca; en mayúsculas solo si es corta (HSN)
        m = escr[mk].most_common(1)[0][0]; return m if not m.isupper() and not m.islower() or len(m) < 4 else m.title()
    marcas = [m for m, _ in collections.Counter(x[2] for x in L).most_common()]; I = {m: i for i, m in enumerate(marcas)}; r1 = lambda v: int(v) if v == int(v) else round(v, 1)
    al = [[n, I[mk], round(k), r1(round(p, 1)), r1(round(h, 1)), r1(round(g, 1)), round(ra), GR.index(gr)] for _, n, mk, k, p, h, g, ra, gr in L]
    json.dump({'fuente': 'Open Food Facts (openfoodfacts.org), licencia ODbL 1.0', 'fecha': time.strftime('%Y-%m'), 'gr': GR, 'marcas': [buena(m) for m in marcas], 'al': al}, open(os.path.join(web, 'datos', 'super.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    print(len(al), 'productos y', len(marcas), 'marcas en datos/super.json', os.path.getsize(os.path.join(web, 'datos', 'super.json')) // 1024, 'KB', round(time.time() - t0), 's')


if sys.argv[1] == 'bajar': bajar(sys.argv[2])
else: limpiar(sys.argv[1])
