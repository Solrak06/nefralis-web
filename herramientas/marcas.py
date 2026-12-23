"""Archivos de marcas que carga la web: datos/cadenas.json y datos/super.json → assets/datos/{cadenas,super,super2}.json

python herramientas/marcas.py      (lo llama también generar_paginas.py)
Formato corto, en listas, para que pesen poco: el buscador (assets/sitio.js, deMarca) sabe leerlas.
  cadenas: cad = [id, nombre, fecha, es de EE. UU., dirección de su página] · sec = apartados · al = [cadena, nombre, kcal, prot, hidr, grasa, gramos, apartado, 1 si no se sabe el peso]
  super:   marcas, gr (grupos) y al = [nombre, marca, kcal, prot, hidr, grasa, gramos de la ración, grupo]; super2 son los menos consultados
"""
import json, os, re, unicodedata
web = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PRIMERA = 20000
SEC = ['Hamburguesas', 'Pollo', 'Pizzas', 'Tacos y burritos', 'Bocadillos', 'Carnes', 'Para picar', 'Ensaladas', 'Café y desayuno', 'Postres', 'Bebidas', 'Salsas y extras']
# lo que todo el mundo pide, delante cuando solo se escribe el nombre de la cadena
ICONOS = ['Big Mac', 'McCrispy Original', 'Cuarto de Libra', 'Whopper', 'Doble Whopper', 'Long Chicken', '3 piezas pollo receta original', '3 tiras de pechuga crujientes', '5 alitas picantes', 'Sub Pollo Teriyaki (15 cm)', 'Sub Pavo (15 cm)', 'Pizza barbacoa', 'Crunchywrap supreme (carne picada)', 'Quesadilla (carne picada)',
          'Hamburguesa con queso', 'Croissant horneado', 'Muffin Arándanos', 'The Popeyes One', 'BerliTim Clásico', 'Pizza pepperoni, masa clásica (porción)', 'Pizza de queso, masa clásica (porción)', 'Classic Single con queso']
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', ''.join(c for c in unicodedata.normalize('NFD', s.lower().replace("'", '')) if unicodedata.category(c) != 'Mn')).strip('-')


def cadenas():
    d = json.load(open(os.path.join(web, 'datos', 'cadenas.json'), encoding='utf8')); C = list(d['cadenas']); vistos = set(); al = []
    for o in sorted(d['al'], key=lambda o: (C.index(o['c']), ICONOS.index(o['n']) if o['n'] in ICONOS else 99, SEC.index(o['s']))):
        if (o['c'], slug(o['n'])) in vistos: continue
        vistos.add((o['c'], slug(o['n']))); r = lambda v: int(v) if v == int(v) else v
        al.append([C.index(o['c']), o['n'][0].upper() + o['n'][1:], *(r(o[q]) for q in 'kphg'), r(o['ra']), SEC.index(o['s']), *([1] if o.get('x') else [])])
    return {'cad': [[c, v['n'], v['fecha'], v.get('us', 0), slug(v['n'])] for c, v in d['cadenas'].items()], 'sec': SEC, 'al': al}


def escribir():
    out = os.path.join(web, 'assets', 'datos'); pon = lambda n, x: (json.dump(x, open(os.path.join(out, n), 'w', encoding='utf8', newline='\n'), ensure_ascii=False, separators=(',', ':')), print(n, len(x['al']), os.path.getsize(os.path.join(out, n)) // 1024, 'KB'))
    pon('cadenas.json', cadenas()); d = json.load(open(os.path.join(web, 'datos', 'super.json'), encoding='utf8'))
    # frutos secos con las cifras de un puñado en lugar de 100 g
    d['al'] = [a for a in d['al'] if not (a[2] < 400 and re.match(r'(?:100 ?% )?(?:cacahuete|almendra|nuez|nueces|anacardo|pistacho|avellana)', a[0].lower()))]
    # carne, pescado, huevos o lácteos con más de 45 g de proteína: una errata de quien lo apuntó, salvo lo seco o en polvo
    seco = re.compile(r'prote|whey|isol|sec[oa]|cecina|jerky|clara|polvo|casein|bacalao|mojama|cortez|torrezn|chicharr|snack|chips|tiras|crujien|nori|alga|deshidrat|liofil|bonito.*copos|katsuobushi', re.I); raro = {d['gr'].index(g) for g in ('Carnes y aves', 'Pescado y marisco', 'Huevos', 'Lácteos', 'Verduras', 'Frutas', 'Platos caseros', 'Cocina del mundo')}
    n0 = len(d['al']); d['al'] = [a for a in d['al'] if not (a[7] in raro and a[3] > 45 and not seco.search(a[0]))]; print('proteína imposible:', n0 - len(d['al']))
    # «una ración» de 381 g de yogur es el envase entero: sin ración fiable, se cuenta por 100 g
    come = {d['gr'].index(g) for g in ('Bebidas', 'Platos caseros', 'Cocina del mundo', 'Comida rápida y preparados', 'Ensaladas') if g in d['gr']}
    for a in d['al']:
        if a[6] > 300 and a[7] not in come: a[6] = 0
    for n, l in (('super.json', d['al'][:PRIMERA]), ('super2.json', d['al'][PRIMERA:])):
        ms = sorted({a[1] for a in l}); I = {m: i for i, m in enumerate(ms)}
        pon(n, {'fuente': d['fuente'], 'fecha': d['fecha'], 'gr': d['gr'], 'marcas': [d['marcas'][m] for m in ms], 'al': [[a[0], I[a[1]], *a[2:]] for a in l]})


if __name__ == '__main__': escribir()
