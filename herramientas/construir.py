"""Une fuente/ y datos/ en Web/index.html (el archivo que se publica).

Uso:  python herramientas/construir.py

Desde la v5.0 genera un documento HTML completo (doctype, head y body): sirve tal cual
para GitHub Pages y para cualquier alojamiento estático.
"""
import os, glob, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import podar

web = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# cada figura (assets/luz/g-*.webp) lleva su copia de 560 px para el móvil; se rehace si cambia la grande
for _g in glob.glob(os.path.join(web, 'assets', 'luz', 'g-*.webp')):
    _m = _g[:-5] + '-m.webp'
    if not _g.endswith('-m.webp') and (not os.path.exists(_m) or os.path.getmtime(_m) < os.path.getmtime(_g)):
        from PIL import Image as _I
        _I.open(_g).convert('RGBA').resize((560, 560), _I.LANCZOS).save(_m + '.tmp', 'WEBP', quality=80, method=4)
        os.replace(_m + '.tmp', _m)   # si se corta a medias, no queda una imagen rota
FUENTES = open(os.path.join(web, 'assets', 'fuentes', 'fuentes.css'), encoding='utf8').read().replace('\n', '')
fuente = os.path.join(web, 'fuente')
datos = os.path.join(web, 'datos')
leer = lambda p: open(p, encoding='utf8').read()

DESCRIPCION = ("Calorías y macros de los alimentos, niveles de fuerza por ejercicio y rutinas a tu medida, "
               "sin crear una cuenta. Nefralis es la app de gimnasio para Android: registra tus sesiones, "
               "tu comida y tu progreso.")
BASE = 'https://solrak06.github.io/nefralis-web/'   # la misma que en generar_paginas.py

# La intro de la portada: quien decide si se ve (fuente/umbral.js) va en la cabecera, antes de las hojas de estilo para
# no esperar por ellas. Su paquete sale de intro/ (ver LEEME) y lleva la huella de los archivos para no quedarse en caché.
import hashlib, json, re
huella = hashlib.sha1(b''.join(open(os.path.join(web, 'assets', 'intro', n), 'rb').read() for n in ('intro.js', 'contornos.webp', 'volumen.webp'))).hexdigest()[:8]
# v10: una sola hoja (fuente/nefralis.css) dentro de index.html. La de las páginas sueltas es esa misma, recortada a lo que usan, más fuente/sitio.css.
escribe = lambda n, t: open(os.path.join(web, 'assets', n), 'w', encoding='utf8', newline='\n').write(t)
escribe('sitio.css', podar.para_paginas())
# sitio.js e i18n.js cambian con la web: llevan la huella de su contenido para que nadie se quede con los antiguos en caché
vs = {n: '?v=' + hashlib.sha1(open(os.path.join(web, 'assets', n), 'rb').read()).hexdigest()[:8] for n in ('sitio.js', 'i18n.js')}
# v9.3: multilenguaje (assets/i18n.js). La cabecera decide el idioma antes de pintar: ?lang=xx, el elegido antes o el del
# navegador. Fuera del español, la página espera oculta (máx. 2,5 s) a su diccionario para no enseñar un parpadeo en español.
def _huella_dic():
    d = os.path.join(web, 'assets', 'i18n')
    fs = sorted(glob.glob(os.path.join(d, '*.json'))) if os.path.isdir(d) else []
    return '?v=' + hashlib.sha1(b''.join(open(f, 'rb').read() for f in fs)).hexdigest()[:8]
IDIOMA_JS = ('(()=>{const L=["es","en","pt","fr","it","de"],h=document.documentElement;let l=new URLSearchParams(location.search).get("lang");'
             'try{if(L.includes(l))localStorage.setItem("nef_idioma",l);else l=localStorage.getItem("nef_idioma")}catch(e){}'
             'if(!L.includes(l)){l="es";for(const x of navigator.languages||[navigator.language]){const c=(x||"").slice(0,2).toLowerCase();if(L.includes(c)){l=c;break}}}'
             'window.__NEF_LANG=l;window.__NEF_I18NV="' + _huella_dic() + '";h.lang=l;if(l!=="es")h.classList.add("i18n-espera")})()')
# La pieza de la sección por la que se entra (y no el busto siempre): se pide ya, antes de que llegue app.js.
# Y su vista se enseña según llega el HTML (data-entra), sin esperar al guion del final, que ya le pone «activa».
_VISTAS = re.findall(r'data-vista="(\w+)"', leer(os.path.join(fuente, 'body.html')))
ENTRA_CSS = ','.join(f'html[data-entra={v}] #v-{v}' for v in _VISTAS) + '{display:block}'
PRECARGA = ('(()=>{const v=location.hash.slice(1).split(/[=/]/)[0]||"inicio",b=matchMedia("(max-width:800px),(max-width:1100px) and (orientation:portrait)").matches?"luz/busto-m":"luz/busto",'
            'm=matchMedia("(max-width:800px)").matches?"-m":"",a=(()=>{try{return(location.hash.match(/^#atletas=([a-z]+)$/)||[])[1]||JSON.parse(localStorage.nef_fAtl).dep||"futbol"}catch(e){return"futbol"}})(),p={inicio:b,calorias:"luz/bodegon"+(m&&"-v"),ejercicios:"cuerpo/g/frente",rutinas:"luz/rutinas"+(m&&"-v"),planes:"luz/rutinas"+(m&&"-v"),app:"luz/hornacina",aprende:"luz/aprende"+m,'
            'atletas:"sala/"+a+b.slice(9),taller:"luz/entrenar"+m,marca:"luz/entrenar"+m,precios:"luz/columnas"+m,cuenta:"luz/busto-m",gimnasios:"luz/gimnasio"+m,entrenadores:"luz/entrenador"+m}[v];if(p){const l=document.createElement("link");'
            'l.rel="preload";l.as="image";l.fetchPriority="high";l.href="assets/"+p+".webp";document.head.append(l);if(v==="atletas")document.documentElement.style.setProperty("--atl","url("+l.href+")")}'
            'document.documentElement.dataset.entra=' + json.dumps(_VISTAS, separators=(',', ':')) + '.includes(v)?v:"inicio"})()')
umbral = re.sub(r'^\s+', '', re.sub(r'/\*.*?\*/', '', leer(os.path.join(fuente, 'umbral.js')), flags=re.S), flags=re.M).replace('%VERSION%', '?v=' + huella)
UMBRAL = ('<div id="umbral"><div class="umbral-brasa" aria-hidden="true"><i></i><i></i></div><div class="umbral-obra" aria-hidden="true"></div>'
          '<button type="button" class="umbral-salta">Saltar</button></div>\n')

# la técnica de los ejercicios va aparte: solo se pide al entrar en Ejercicios o Rutinas
tec = '\n'.join(l for l in leer(os.path.join(web, 'datos', 'tecnica.txt')).split('\n') if l.strip() and l[0] != '#') + '\n'
escribe(os.path.join('datos', 'tecnica.txt'), tec)
js = '\n'.join(leer(f) for f in sorted(glob.glob(os.path.join(fuente, 'js', '*.js')))).replace('%TECV%', '?v=' + hashlib.sha1(tec.encode('utf8')).hexdigest()[:8]).replace('%TECN%', str(sum(l.startswith('w_') for l in tec.split('\n'))))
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
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
{ld_html}<link rel="icon" href="assets/logo64.png">
<link rel="apple-touch-icon" href="assets/logo64.png">
<script>{IDIOMA_JS}</script>
<style>html.i18n-espera body{{visibility:hidden}}{ENTRA_CSS}</style>
<script>{umbral}</script>
<script>{PRECARGA}</script>
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline' https://www.gstatic.com https://apis.google.com; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob: https:; media-src 'self'; connect-src 'self' https://*.googleapis.com https://*.firebaseio.com wss://*.firebaseio.com https://www.gstatic.com; frame-src https://nefralis-7e999.firebaseapp.com https://accounts.google.com https://www.youtube.com; object-src 'none'; base-uri 'self'; form-action 'self'">
<link rel="preload" as="font" type="font/woff2" href="assets/fuentes/roboto-normal-4.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="assets/fuentes/jost-normal-6.woff2" crossorigin>
<style>{FUENTES}</style>
'''
import datetime
sello = '<!-- construida ' + datetime.datetime.now().strftime('%Y-%m-%d %H:%M') + ' -->\n'
partes = [
    cabeza + sello,
    '<style>\n' + leer(os.path.join(fuente, 'nefralis.css')) + '\n</style>\n</head>\n<body>\n' + UMBRAL,
    leer(os.path.join(fuente, 'body.html')),
    '\n<script src="assets/i18n.js' + vs['i18n.js'] + '" defer fetchpriority="low"></script>\n<script src="assets/app.js%APPV%" defer fetchpriority="low"></script>\n<script src="assets/sitio.js' + vs['sitio.js'] + '" defer fetchpriority="low"></script>\n</body>\n</html>\n',
]
# v8.5: el código y los datos van en assets/app.js (defer): el HTML pesa ~350 KB menos de lo que hay que analizar antes de
# pintar, y el navegador guarda el script en caché entre visitas. La huella de su contenido evita versiones viejas.
# v9.1: los 12 escalones de la app (Iniciado…Titán) con sus umbrales reales, los mismos que las fichas sueltas.
#   En los de peso son veces el peso corporal; en los de repeticiones y segundos, el número tal cual.
def _n(v): return int(v) if float(v).is_integer() else round(v, 2)
U12 = json.dumps({i: [[_n(x) for x in v['h']], [_n(x) for x in v['m']]] for i, v in json.load(open(os.path.join(datos, 'umbrales.json'), encoding='utf8'))['u'].items()}, separators=(',', ':'), ensure_ascii=False)
APP = ('window.__NEF_DATOS={frases:' + leer(os.path.join(datos, 'frases.json')) + ',catalogo:' + leer(os.path.join(datos, 'catalogo.json'))
       + ',extra:' + leer(os.path.join(datos, 'extra.json')) + ',atletas:' + leer(os.path.join(datos, 'atletas.json')) + ',u12:' + U12 + '};\n(()=>{"use strict";\n' + js + '\n})();\n')
salida = ''.join(partes)
import re as _re0
# Entrenadores y Gimnasios: su primera pantalla va escrita en el HTML, con los textos de PROPUESTAS y la plantilla de htmlPropuesta
_eco = leer(os.path.join(fuente, 'js', '9zb_ecosistema.js'))
_tik = _re0.search(r"TIKTOK_NEF='([^']+)'", _eco)[1]
_molde = _re0.search(r'return `(<section class="prop-cab .*?</section>)', _eco, _re0.S)[1]
for _k, _m in (('ent', 'PROP_ENT'), ('gym', 'PROP_GYM')):
    _v = _re0.search(_k + r":[{]n:'([^']+)',f:'([^']+)',alt:'([^']+)',d:'([^']+)',w:(\d+),h:(\d+),mh:(\d+),cta:'([^']+)'", _eco).groups()
    _t = _molde
    for _a, _b in (*zip(('p.n', 'p.f', 'p.alt', 'p.d', 'p.w', 'p.h', 'p.mh', 'p.cta'), _v), ('h', 'h1'), ('TIKTOK_NEF', _tik)):
        _t = _t.replace('$' + '{' + _a + '}', _b)
    assert '$' + '{' not in _t, _t
    salida = salida.replace('%' + _m + '%', _t, 1)
# las piezas de 1248 px tienen una copia de 800 (-m) para el móvil
_dos = lambda t: _re0.sub(r'(<img class="pieza[^>]*?) (data-)?src="(assets/luz/(?:rutinas|aprende|historial|entrenar|bodegon|columnas|marca))\.webp"', r'\1 \2src="\3.webp" \2srcset="\3-m.webp 800w,\3.webp 1248w" sizes="(max-width:800px) 260px,1248px"', t)
salida, APP = _dos(salida), _dos(APP)
# v8.4: toda imagen sin «loading» se carga al acercarse (las vistas ocultas ya no descargan sus fotos al arrancar); el logo, no
salida = _re0.sub(r'<img (?![^>]*\bloading=)(?![^>]*logo64)', '<img loading="lazy" ', salida)
APP = _re0.sub(r'<img (?![^>]*\bloading=)(?![^>]*logo64)', '<img loading="lazy" ', APP)
# v12.2: se publica minificado (~40 KB menos por la red). La copia legible es la que leen las pruebas. Si en este equipo no
# está esbuild (viene con cualquier proyecto de Remotion), se publica la legible: funciona igual, solo pesa más.
_leg = os.path.join(web, 'herramientas', 'app.legible.js')
open(_leg, 'w', encoding='utf8', newline='\n').write(APP)
import subprocess
_esb = os.environ.get('ESBUILD') or next(iter(glob.glob(os.path.join(web, '..', 'Videos', '*', 'node_modules', '@esbuild', 'win32-x64', 'esbuild.exe'))), '')
if _esb:
    APP = subprocess.run([_esb, _leg, '--minify', '--charset=utf8', '--target=es2020', '--log-level=error'], capture_output=True, check=True).stdout.decode('utf8')
else:
    print('AVISO: sin esbuild, app.js va sin minificar')
open(os.path.join(web, 'assets', 'app.js'), 'w', encoding='utf8', newline='\n').write(APP)
salida = salida.replace('%APPV%', '?v=' + hashlib.sha1(APP.encode('utf8')).hexdigest()[:8], 1)
# v8.4: la CSP no permite código en línea: cada <script> ejecutable se autoriza por su huella SHA-256.
import re as _re, hashlib as _hl, base64 as _b64
_huellas = ["'sha256-" + _b64.b64encode(_hl.sha256(m.encode('utf8')).digest()).decode() + "'"
            for m in _re.findall(r'<script>(.*?)</script>', salida, _re.S)]
salida = salida.replace("script-src 'self' 'unsafe-inline'", "script-src 'self' " + ' '.join(_huellas), 1)
open(os.path.join(web, 'index.html'), 'w', encoding='utf8', newline='\n').write(salida)
print('index.html', len(salida), 'caracteres')
