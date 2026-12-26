"""Saca de la app la tabla de alimentos (USDA) y los umbrales de fuerza → datos/alimentos.json y datos/umbrales.json."""
import re, json, os, sys
APP = r'C:/Users/lanza/AndroidStudioProjects/Nefralis'
J = APP + '/app/src/main/java/com/carlosrodriguezromero/nefralis/'
web = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
leer = lambda p: open(p, encoding='utf8').read()

# grupos: de los comentarios de mapa_alimentos.py
grupo = {}; g = 'Otros'
for l in leer(APP + '/herramientas/usda/mapa_alimentos.py').splitlines():
    m = re.match(r'\s*# ── (.+?) ──', l)
    if m: g = re.sub(r'\s*\(.*?\)', '', m.group(1)).strip(); continue
    if l.startswith('RECETAS'): g = 'Platos'
    m = re.match(r'\s*\("([a-z0-9_]+)"', l)
    if m: grupo[m.group(1)] = g
al = []
# Desde el 26/12/2026 la app ya no lleva TablaAlimentos.kt: usa la base grande, que sale de datos/alimentos.json (la lista de esta web)
# con herramientas/alimentos/generar_base.py. Aquí solo quedan los umbrales de fuerza; con una app de antes, también la tabla.
TABLA = J + 'alimentacion/data/TablaAlimentos.kt'
for m in re.finditer(r'A\("([a-z0-9_]+)", (\d+), listOf\((.*?)\), ([\d.]+), ([\d.]+), ([\d.]+), ([\d.]+), ([\d.]+), (\d+), (true|false)\)', leer(TABLA) if os.path.exists(TABLA) else ''):
    alias = re.findall(r'"([^"]+)"', m.group(3))
    al.append(dict(id=m.group(1), fdc=int(m.group(2)), n=alias[0], al=alias[1:], k=float(m.group(4)), p=float(m.group(5)),
                   h=float(m.group(6)), g=float(m.group(7)), u=float(m.group(8)), r=m.group(10) == 'true', gr=grupo.get(m.group(1), 'Otros')))
if al: json.dump(al, open(web + '/datos/alimentos.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
if al: print('alimentos', len(al), sorted(set(a['gr'] for a in al)))

um = {}
for f in ('data/catalogo/UmbralesEscalones.kt', 'data/catalogo/CatalogoAmpliado.kt'):
    for m in re.finditer(r'^([a-z0-9_]+);([\d.,]+);([\d.,]+)(;x)?$', leer(J + f), re.M):
        um[m.group(1)] = dict(h=[float(x) for x in m.group(2).split(',')], m=[float(x) for x in m.group(3).split(',')], x=bool(m.group(4)))
liga = leer(J + 'data/catalogo/LigaNefralis.kt')
json.dump(dict(esc=['Iniciado','Aprendiz','Discípulo','Hoplita','Legionario','Centurión','Gladiador','Espartano','Pretoriano','Héroe','Semidiós','Titán'],
               top=[100,80,65,50,35,20,10,5,2.5,1,0.5,0.1], u=um), open(web + '/datos/umbrales.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('umbrales', len(um))
