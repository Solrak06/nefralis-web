"""Une fuente/ y datos/ en Web/index.html (el archivo que se publica).

Uso:  python herramientas/construir.py

Desde la v5.0 genera un documento HTML completo (doctype, head y body): sirve tal cual
para GitHub Pages y para cualquier alojamiento estático.
"""
import os, glob

web = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fuente = os.path.join(web, 'fuente')
datos = os.path.join(web, 'datos')
leer = lambda p: open(p, encoding='utf8').read()

DESCRIPCION = ("Calorías y macros de los alimentos, niveles de fuerza por ejercicio y generador de rutinas, "
               "gratis y sin cuenta. Nefralis es la app de gimnasio para Android: registra tus sesiones, "
               "tu comida y tu progreso.")
BASE = 'https://solrak06.github.io/nefralis-web/'   # la misma que en generar_paginas.py

js = '\n'.join(leer(f) for f in sorted(glob.glob(os.path.join(fuente, 'js', '*.js'))))
# Datos estructurados de la portada: qué es el sitio y de quién. Solo lo que se ve en la página
# (sin precio ni valoraciones de la app: no hay dato). Las redes son las de fuente/js/9q_epico.js.
import json
LD = [
    {'@context': 'https://schema.org', '@type': 'WebSite', '@id': BASE + '#web', 'url': BASE, 'name': 'Nefralis',
     'description': DESCRIPCION, 'inLanguage': 'es', 'publisher': {'@id': BASE + '#org'}},
    {'@context': 'https://schema.org', '@type': 'Organization', '@id': BASE + '#org', 'name': 'Nefralis', 'url': BASE,
     'logo': {'@type': 'ImageObject', 'url': BASE + 'assets/logo.webp', 'width': 560, 'height': 560},
     'sameAs': ['https://www.youtube.com/@nefralisapp', 'https://www.tiktok.com/@nefralis']},
]
ld_html = ''.join('<script type="application/ld+json">' + json.dumps(x, ensure_ascii=False, separators=(',', ':')) + '</script>\n' for x in LD)
cabeza = f'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Nefralis · Calorías, ejercicios y rutinas de gimnasio</title>
<link rel="canonical" href="{BASE}">
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="description" content="{DESCRIPCION}">
<meta name="robots" content="max-image-preview:large">
<meta name="theme-color" content="#0B0C0E">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Nefralis">
<meta property="og:locale" content="es_ES">
<meta property="og:url" content="{BASE}">
<meta property="og:title" content="Nefralis · Calorías, ejercicios y rutinas de gimnasio">
<meta property="og:description" content="{DESCRIPCION}">
<meta property="og:image" content="{BASE}assets/video/presentacion.jpg">
<meta property="og:image:width" content="1280">
<meta property="og:image:height" content="720">
<meta name="twitter:card" content="summary_large_image">
{ld_html}<link rel="icon" href="assets/logo64.png">
<link rel="apple-touch-icon" href="assets/logo64.png">
<link rel="preload" as="image" href="assets/video/presentacion.jpg">
<link rel="stylesheet" href="assets/sitio.css">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700;900&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Manrope:wght@400;500;600;700;800&display=swap">
'''
import datetime
sello = '<!-- construida ' + datetime.datetime.now().strftime('%Y-%m-%d %H:%M') + ' -->\n'
partes = [
    cabeza + sello,
    '<style>\n' + '\n'.join(leer(f) for f in sorted(glob.glob(os.path.join(fuente, 'styles*.css')))) + '\n</style>\n</head>\n<body>\n',
    leer(os.path.join(fuente, 'body.html')),
    '\n<script id="datosFrases" type="application/json">' + leer(os.path.join(datos, 'frases.json')) + '</script>\n',
    '<script id="datosCatalogo" type="application/json">' + leer(os.path.join(datos, 'catalogo.json')) + '</script>\n',
    '<script id="datosExtra" type="application/json">' + leer(os.path.join(datos, 'extra.json')) + '</script>\n',
    '<script>\n(()=>{"use strict";\n' + js + '\n})();\n</script>\n<script src="assets/sitio.js" defer></script>\n</body>\n</html>\n',
]
salida = ''.join(partes)
open(os.path.join(web, 'index.html'), 'w', encoding='utf8', newline='\n').write(salida)
print('index.html', len(salida), 'caracteres')
