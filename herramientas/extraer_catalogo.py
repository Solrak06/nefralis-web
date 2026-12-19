"""Añade a datos/catalogo.json los ejercicios del catálogo ampliado de la app (CatalogoAmpliado.kt).

Uso:  python herramientas/extraer_catalogo.py
El catálogo base (216) ya está en catalogo.json; aquí se suman los 273 de CatalogoAmpliado.kt con su músculo,
familia, descripción, tipo, material y percentiles (hombre y mujer). Sus niveles son estimaciones de la app
(proxy de un ejercicio parecido): se marcan con "x": true. Se puede volver a ejecutar: sustituye los ampliados.
"""
import re, json, os
APP = r'C:/Users/lanza/AndroidStudioProjects/Nefralis/app/src/main/java/com/carlosrodriguezromero/nefralis/data/catalogo/'
web = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ruta = os.path.join(web, 'datos', 'catalogo.json')
cat = json.load(open(ruta, encoding='utf8'))
base = [e for e in cat['e'] if not e.get('x')]
ids = {e['id'] for e in base}

txt = open(APP + 'CatalogoAmpliado.kt', encoding='utf8').read()
UNIDAD = {'KG': 'KG', 'REPETICIONES': 'REPETICIONES', 'SEGUNDOS': 'SEGUNDOS'}
nuevos = []
for b in re.findall(r'add\(EjercicioCatalogo\((.*?)\n        \)\)', txt, re.S):
    def s(k):
        m = re.search(k + r'\s*=\s*"((?:[^"\\]|\\.)*)"', b)
        return m.group(1).replace('\\"', '"') if m else None
    def pct(sexo):
        m = re.search(sexo + r'\s*=\s*PercentilesSexo\(([^)]*)\)', b)
        return [float(x.strip().rstrip('f')) for x in m.group(1).split(',')] if m else None
    un = re.search(r'UnidadNivel\.(\w+)', b)
    e = dict(id=s('id'), n=s('nombre'), m=s('musculo'), d=s('descripcion') or '', f=s('familia'), b=s('idEjercicioBase'),
             eq=re.search(r'Equipamiento\.(\w+)', b).group(1), t=re.search(r'TipoEjercicio\.(\w+)', b).group(1),
             u=UNIDAD.get(un.group(1) if un else '', 'KG'), h=pct('hombre'), w=pct('mujer'), x=True)
    if e['id'] and e['id'] not in ids:
        nuevos.append(e)
cat['e'] = base + nuevos
json.dump(cat, open(ruta, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('base', len(base), '+ ampliados', len(nuevos), '=', len(cat['e']))
