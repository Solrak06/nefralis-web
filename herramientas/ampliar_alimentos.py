"""Amplía la tabla de alimentos de la web con más alimentos del USDA y añade fibra, azúcares, sal, etc. a todos.

Uso:  python herramientas/ampliar_alimentos.py CARPETA_USDA [ver]
  CARPETA_USDA = FoodData_Central_sr_legacy_food_csv_2018-04 descomprimida
  (https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip, dominio público)
Escribe datos/alimentos_extra.json: {"nuevos": [...], "micro": {id: {...}}}. Mismo criterio que la app
(herramientas/usda/generar_tabla.py): la descripción más corta del USDA que contenga todos los términos.
"""
import csv, sys, os, json
web = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
base = sys.argv[1]; ver = len(sys.argv) > 2

C, P, L, CE, LE, V, F, FS, D, R = ('Carnes y aves', 'Pescado y marisco', 'Lácteos', 'Cereales, pan y féculas', 'Legumbres', 'Verduras',
                                    'Frutas', 'Frutos secos y grasas', 'Dulces, bebidas y otros', 'Comida rápida y preparados')
# (nombre, otros nombres, grupo, términos que deben aparecer, términos que no)
EXTRA = [
 ('alitas de pollo', 'alas de pollo', C, ['chicken, broilers or fryers, wing, meat and skin, cooked, roasted'], []),
 ('pollo asado con piel', 'pollo asado', C, ['chicken, broilers or fryers, meat and skin, cooked, roasted'], ['wing', 'back', 'neck', 'leg', 'thigh', 'breast', 'drumstick', 'dark', 'light']),
 ('conejo', '', C, ['rabbit, domesticated, composite of cuts, cooked, roasted'], []),
 ('pato', 'magret de pato', C, ['duck, domesticated, meat only, cooked, roasted'], []),
 ('hígado de ternera', 'hígado', C, ['beef, variety meats and by-products, liver, cooked, braised'], []),
 ('costillas de cerdo', 'costillas', C, ['pork, fresh, spareribs, separable lean and fat, cooked, braised'], []),
 ('solomillo de cerdo', '', C, ['pork, fresh, loin, tenderloin, separable lean only, cooked, roasted'], []),
 ('salami', 'salchichón', C, ['salami, cooked, beef and pork'], []),
 ('mortadela', '', C, ['bologna, beef and pork'], ['low fat', 'lowfat']),
 ('pechuga de pavo en lonchas', 'fiambre de pavo', C, ['turkey breast, sliced, prepackaged'], []),
 ('morcilla', '', C, ['blood sausage'], []),
 ('atún fresco', 'atún rojo', P, ['fish, tuna, fresh, bluefin, cooked, dry heat'], []),
 ('atún en aceite', 'atún en lata en aceite', P, ['fish, tuna, light, canned in oil, drained solids'], ['without salt']),
 ('lubina', '', P, ['fish, sea bass, mixed species, cooked, dry heat'], []),
 ('caballa', '', P, ['fish, mackerel, atlantic, cooked, dry heat'], []),
 ('anchoas', 'anchoas en aceite|boquerones', P, ['fish, anchovy, european, canned in oil, drained solids'], []),
 ('lenguado', 'gallo', P, ['fish, flatfish (flounder and sole species), cooked, dry heat'], []),
 ('pez espada', 'emperador', P, ['fish, swordfish, cooked, dry heat'], []),
 ('salmón ahumado', '', P, ['fish, salmon, chinook, smoked'], ['lox']),
 ('rape', '', P, ['fish, monkfish, cooked, dry heat'], []),
 ('sepia', 'choco', P, ['mollusks, cuttlefish, mixed species, cooked, moist heat'], []),
 ('almejas', '', P, ['mollusks, clam, mixed species, cooked, moist heat'], []),
 ('surimi', 'palitos de cangrejo', P, ['fish, surimi'], []),
 ('leche semidesnatada', '', L, ['milk, reduced fat, fluid, 2% milkfat, with added vitamin a and vitamin d'], ['protein', 'nonfat milk solids']),
 ('ricotta', 'queso ricotta', L, ['cheese, ricotta, whole milk'], []),
 ('queso azul', 'roquefort', L, ['cheese, blue'], []),
 ('queso brie', 'brie', L, ['cheese, brie'], []),
 ('queso camembert', 'camembert', L, ['cheese, camembert'], []),
 ('queso gouda', 'gouda', L, ['cheese, gouda'], []),
 ('queso emmental', 'emmental|queso suizo', L, ['cheese, swiss'], ['low', 'process']),
 ('queso edam', 'queso de bola', L, ['cheese, edam'], []),
 ('leche condensada', '', L, ['milk, canned, condensed, sweetened'], []),
 ('leche evaporada', '', L, ['milk, canned, evaporated, with added vitamin d and without added vitamin a'], []),
 ('batido de chocolate', 'leche con chocolate', L, ['milk, chocolate, fluid, commercial, whole'], []),
 ('nata montada', '', L, ['cream, whipped, cream topping, pressurized'], []),
 ('pan de pita', '', CE, ['bread, pita, white, enriched'], []),
 ('bagel', '', CE, ['bagels, plain, enriched, with calcium propionate'], ['toasted']),
 ('pan de hamburguesa', 'pan de perrito', CE, ['rolls, hamburger or hotdog, plain'], []),
 ('harina de trigo', 'harina', CE, ['wheat flour, white, all-purpose, enriched, bleached'], []),
 ('maicena', 'almidón de maíz', CE, ['cornstarch'], []),
 ('bulgur', '', CE, ['bulgur, cooked'], []),
 ('cebada', '', CE, ['barley, pearled, cooked'], []),
 ('mijo', '', CE, ['millet, cooked'], []),
 ('palomitas', 'palomitas de maíz', CE, ['snacks, popcorn, air-popped'], ['white']),
 ('tortitas de arroz', '', CE, ['snacks, rice cakes, brown rice, plain'], ['unsalted']),
 ('muesli', '', CE, ['cereals ready-to-eat, muesli, dried fruit and nuts'], []),
 ('copos de maíz', 'corn flakes', CE, ["cereals ready-to-eat, kellogg, kellogg's corn flakes"], []),
 ('fideos de arroz', '', CE, ['rice noodles, cooked'], []),
 ('pasta integral', 'espaguetis integrales', CE, ['pasta, whole-wheat, cooked'], []),
 ('arroz salvaje', '', CE, ['wild rice, cooked'], []),
 ('puré de patatas', '', CE, ['potatoes, mashed, home-prepared, whole milk and margarine added'], []),
 ('yuca', 'mandioca', CE, ['cassava, raw'], []),
 ('soja cocida', 'soja', LE, ['soybeans, mature cooked, boiled, without salt'], []),
 ('edamame', '', LE, ['edamame, frozen, prepared'], []),
 ('habas', '', LE, ['broadbeans (fava beans), mature seeds, cooked, boiled, without salt'], []),
 ('alubias negras', 'frijoles negros', LE, ['beans, black, mature seeds, cooked, boiled, without salt'], ['turtle']),
 ('alubias pintas', 'judías pintas', LE, ['beans, pinto, mature seeds, cooked, boiled, without salt'], []),
 ('tempeh', '', LE, ['tempeh'], ['cooked']),
 ('altramuces', '', LE, ['lupins, mature seeds, cooked, boiled, without salt'], []),
 ('ajo', '', V, ['garlic, raw'], []),
 ('puerro', '', V, ['leeks, (bulb and lower leaf-portion), raw'], []),
 ('apio', '', V, ['celery, raw'], []),
 ('alcachofa', 'alcachofas', V, ['artichokes, (globe or french), cooked, boiled, drained, without salt'], []),
 ('calabaza', '', V, ['pumpkin, cooked, boiled, drained, without salt'], []),
 ('rúcula', '', V, ['arugula, raw'], []),
 ('kale', 'col rizada', V, ['kale, raw'], []),
 ('acelgas', '', V, ['chard, swiss, cooked, boiled, drained, without salt'], []),
 ('coles de Bruselas', '', V, ['brussels sprouts, cooked, boiled, drained, without salt'], []),
 ('rábano', 'rabanitos', V, ['radishes, raw'], ['oriental', 'white', 'hawaiian']),
 ('nabo', '', V, ['turnips, cooked, boiled, drained, without salt'], []),
 ('endibia', '', V, ['endive, raw'], []),
 ('pimiento rojo', '', V, ['peppers, sweet, red, raw'], []),
 ('setas', 'setas de ostra', V, ['mushrooms, oyster, raw'], []),
 ('pepinillos', '', V, ['pickles, cucumber, dill or kosher dill'], []),
 ('chucrut', '', V, ['sauerkraut, canned, solids and liquids'], ['low sodium']),
 ('brotes de soja', '', V, ['mung beans, mature seeds, sprouted, raw'], []),
 ('hinojo', '', V, ['fennel, bulb, raw'], []),
 ('limón', '', F, ['lemons, raw, without peel'], []),
 ('pomelo', '', F, ['grapefruit, raw, pink and red, all areas'], []),
 ('cerezas', '', F, ['cherries, sweet, raw'], []),
 ('ciruela', 'ciruelas', F, ['plums, raw'], []),
 ('albaricoque', 'albaricoques', F, ['apricots, raw'], []),
 ('nectarina', '', F, ['nectarines, raw'], []),
 ('higos', '', F, ['figs, raw'], []),
 ('granada', '', F, ['pomegranates, raw'], []),
 ('papaya', '', F, ['papayas, raw'], []),
 ('frambuesas', '', F, ['raspberries, raw'], []),
 ('moras', '', F, ['blackberries, raw'], []),
 ('coco', '', F, ['nuts, coconut meat, raw'], []),
 ('caqui', '', F, ['persimmons, japanese, raw'], []),
 ('maracuyá', 'fruta de la pasión', F, ['passion-fruit, (granadilla), purple, raw'], []),
 ('chirimoya', '', F, ['cherimoya, raw'], []),
 ('higos secos', '', F, ['figs, dried, uncooked'], []),
 ('orejones', 'albaricoques secos', F, ['apricots, dried, sulfured, uncooked'], []),
 ('ciruelas pasas', '', F, ['plums, dried (prunes), uncooked'], []),
 ('arándanos rojos secos', '', F, ['cranberries, dried, sweetened'], ['reduced']),
 ('zumo de manzana', '', F, ['apple juice, canned or bottled, unsweetened, without added ascorbic acid'], []),
 ('compota de manzana', '', F, ['applesauce, canned, unsweetened, without added ascorbic acid'], []),
 ('avellanas', '', FS, ['nuts, hazelnuts or filberts'], ['blanched', 'roasted']),
 ('nueces de macadamia', 'macadamias', FS, ['nuts, macadamia nuts, raw'], []),
 ('nueces de Brasil', '', FS, ['nuts, brazilnuts, dried, unblanched'], []),
 ('nueces pecanas', 'pecanas', FS, ['nuts, pecans'], ['roasted']),
 ('piñones', '', FS, ['nuts, pine nuts, dried'], ['pinyon']),
 ('castañas', '', FS, ['nuts, chestnuts, european, roasted'], []),
 ('semillas de sésamo', 'sésamo', FS, ['seeds, sesame seeds, whole, dried'], []),
 ('tahini', '', FS, ['seeds, sesame butter, tahini, from roasted and toasted kernels'], []),
 ('semillas de lino', 'linaza', FS, ['seeds, flaxseed'], []),
 ('semillas de calabaza', 'pipas de calabaza', FS, ['seeds, pumpkin and squash seed kernels, dried'], []),
 ('aceite de girasol', '', FS, ['oil, sunflower, linoleic, (approx. 65%)'], []),
 ('aceite de coco', '', FS, ['oil, coconut'], []),
 ('margarina', '', FS, ['margarine, regular, 80% fat, composite, stick, with salt'], ['vitamin']),
 ('manteca de cerdo', '', FS, ['lard'], []),
 ('crema de almendras', '', FS, ['nuts, almond butter, plain, without salt added'], []),
 ('coco rallado', '', FS, ['nuts, coconut meat, dried (desiccated), not sweetened'], []),
 ('donut', 'rosquilla', D, ['doughnuts, cake-type, plain (includes unsugared, old-fashioned)'], []),
 ('magdalena', 'muffin', D, ['muffins, plain, prepared from recipe, made with low fat (2%) milk'], []),
 ('bizcocho', '', D, ['cake, sponge, commercially prepared'], []),
 ('brownie', '', D, ['cookies, brownies, commercially prepared'], ['reduced']),
 ('tarta de queso', 'cheesecake', D, ['cake, cheesecake, commercially prepared'], []),
 ('chocolate blanco', '', D, ['candies, white chocolate'], []),
 ('cacao en polvo', 'cacao puro', D, ['cocoa, dry powder, unsweetened'], ['alkali', 'hershey']),
 ('gominolas', '', D, ['candies, gumdrops, starch jelly pieces'], []),
 ('caramelos', '', D, ['candies, hard'], ['dietetic']),
 ('barrita de cereales', '', D, ['snacks, granola bars, hard, plain'], []),
 ('nachos', 'totopos', D, ['snacks, tortilla chips, plain, white corn'], ['unsalted']),
 ('galletas saladas', '', D, ['crackers, saltines (includes oyster, soda, soup)'], []),
 ('tónica', '', D, ['tonic water'], []),
 ('bebida energética', '', D, ['beverages, energy drink, red bull'], ['sugar free', 'sugar-free']),
 ('té', 'té negro', D, ['beverages, tea, black, brewed, prepared with tap water'], ['decaf']),
 ('leche de coco', '', D, ['nuts, coconut milk, canned (liquid expressed from grated meat and water)'], []),
 ('agua de coco', '', D, ['nuts, coconut water (liquid from coconuts)'], []),
 ('vino blanco', '', D, ['alcoholic beverage, wine, table, white'], [',  ', 'chardonnay', 'riesling', 'sauvignon', 'pinot', 'chenin', 'fume', 'muller', 'gewurz', 'late harvest', 'semillon', 'muscat']),
 ('whisky', '', D, ['alcoholic beverage, distilled, whiskey, 86 proof'], []),
 ('ginebra', '', D, ['alcoholic beverage, distilled, gin, 90 proof'], []),
 ('ron', '', D, ['alcoholic beverage, distilled, rum, 80 proof'], []),
 ('vodka', '', D, ['alcoholic beverage, distilled, vodka, 80 proof'], []),
 ('salsa de soja', '', D, ['soy sauce made from soy and wheat (shoyu)'], ['low sodium']),
 ('mostaza', '', D, ['mustard, prepared, yellow'], []),
 ('vinagre balsámico', 'vinagre de módena', D, ['vinegar, balsamic'], []),
 ('salsa barbacoa', '', D, ['sauce, barbecue'], ['low', 'kraft', 'bull', 'baby', 'open pit']),
 ('pesto', 'salsa pesto', D, ['sauce, pesto, ready-to-serve, refrigerated'], []),
 ('sirope de arce', 'jarabe de arce', D, ['syrups, maple'], []),
 ('sirope de agave', '', D, ['sweetener, syrup, agave'], []),
 ('azúcar moreno', '', D, ['sugars, brown'], []),
 ('hamburguesa completa', 'hamburguesa con pan', R, ['fast foods, hamburger; single, regular patty; with condiments'], ['vegetables']),
 ('nuggets de pollo', 'nuggets', R, ['fast foods, chicken, breaded and fried, boneless pieces, plain'], []),
 ('perrito caliente', 'hot dog con pan', R, ['fast foods, hotdog, plain'], []),
 ('burrito', '', R, ['fast foods, burrito, with beans and beef'], []),
 ('lasaña', '', R, ['lasagna with meat & sauce, frozen entree'], ['low']),
 ('nachos con queso', '', R, ['fast foods, nachos, with cheese'], [',  beans', 'jalapeno']),
 ('aros de cebolla', '', R, ['fast foods, onion rings, breaded and fried'], []),
 ('tacos', 'taco', R, ['fast foods, taco with beef, cheese and lettuce, hard shell'], []),
]

from alimentos_mas import MAS   # v8.2: ampliación grande
EXTRA = EXTRA + MAS

foods = {r['fdc_id']: r['description'] for r in csv.DictReader(open(os.path.join(base, 'food.csv'), encoding='utf-8'))}
NUT = {'1008': 'k', '1003': 'p', '1004': 'g', '1005': 'h', '1079': 'fi', '2000': 'az', '1258': 'sat', '1093': 'na', '1253': 'col',
       '1092': 'pot', '1087': 'ca', '1089': 'fe', '1090': 'mg', '1162': 'vc', '1051': 'ag', '1018': 'alc'}
val = {}
for r in csv.DictReader(open(os.path.join(base, 'food_nutrient.csv'), encoding='utf-8')):
    if r['nutrient_id'] in NUT: val.setdefault(r['fdc_id'], {})[NUT[r['nutrient_id']]] = float(r['amount'])

import re, unicodedata
def clave(s):
    s = ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn').lower()
    return re.sub(r'[^a-z0-9]+', '_', s).strip('_')
actuales = json.load(open(os.path.join(web, 'datos', 'alimentos.json'), encoding='utf8'))
ids = {a['id'] for a in actuales}; fdcs = {a['fdc'] for a in actuales}; nombres = {clave(a['n']) for a in actuales} | {clave(x) for a in actuales for x in a['al']}
MICRO = ('fi', 'az', 'sat', 'na', 'col', 'pot', 'ca', 'fe', 'mg', 'vc', 'ag', 'alc')
micro = {a['id']: {k: round(v, 2) for k, v in val.get(str(a['fdc']), {}).items() if k in MICRO} for a in actuales if a['fdc']}
nuevos = []; fallos = 0
for nombre, otros, grupo, inc, exc in EXTRA:
    cand = sorted((len(d), d, f) for f, d in foods.items() if all(t.lower() in d.lower() for t in inc) and not any(t.lower() in d.lower() for t in exc)
                  and all(k in val.get(f, {}) for k in 'kpgh'))
    i = 'x_' + clave(nombre)
    if not cand: print('FALTA', nombre, inc); fallos += 1; continue
    _, d, f = cand[0]; v = val[f]
    if int(f) in fdcs or clave(nombre) in nombres: print('REPETIDO', nombre, d); fallos += 1; continue
    fdcs.add(int(f)); nombres.add(clave(nombre))
    nuevos.append(dict(id=i, fdc=int(f), n=nombre, al=[x for x in otros.split('|') if x], k=round(v['k'], 1), p=round(v['p'], 2), h=round(v['h'], 2), g=round(v['g'], 2), u=0.0, r=False, gr=grupo, usda=d))
    micro[i] = {k: round(x, 2) for k, x in v.items() if k in MICRO}
    if ver: print(f'{nombre:28} {v["k"]:5.0f} P{v["p"]:5.1f} H{v["h"]:5.1f} G{v["g"]:5.1f} | {d[:95]}')
print(len(nuevos), 'nuevos;', fallos, 'fallos;', len(micro), 'con micronutrientes')
if not ver:
    json.dump({'nuevos': nuevos, 'micro': micro}, open(os.path.join(web, 'datos', 'alimentos_extra.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
